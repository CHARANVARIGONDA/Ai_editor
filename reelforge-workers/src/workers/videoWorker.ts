import { Worker } from 'bullmq';
import IORedis from 'ioredis';
import fs from 'node:fs';
import path from 'node:path';
import type { JobPayload } from '../types';
import { updateJobCompleted, updateJobFailed, updateJobProgress, updateProjectReady } from '../services/db';
import { downloadFromS3, uploadToS3 } from '../services/s3';
import { probeVideo } from '../processors/ffmpeg/probe';
import { transcribeAudio } from '../processors/ai/transcribe';
import { analyzeScene } from '../processors/ai/analyzeScene';
import { cutClip } from '../processors/ffmpeg/cut';
import { assembleClips } from '../processors/ffmpeg/assemble';
import { generateASS } from '../processors/ffmpeg/captions';
import { encodeReelFinal, generateThumbnail as generateThumbnailFrame } from '../processors/ffmpeg/encode';
import { generateVoiceover } from '../processors/ai/voiceover';
import { cleanupJob } from '../utils/cleanup';
import logger from '../utils/logger';

const connection = new IORedis(process.env.REDIS_URL ?? 'redis://localhost:6379', { maxRetriesPerRequest: null });

const worker = new Worker<JobPayload>('video-processing', async (job) => {
  const payload = job.data;
  const { jobId, projectId, rawVideoS3Key, options } = payload;
  const workDir = path.join(process.env.TMP_DIR ?? '/tmp/reelforge', jobId);
  fs.mkdirSync(workDir, { recursive: true });

  try {
    await updateJobProgress(jobId, 5, 'Downloading video');
    const rawPath = path.join(workDir, 'raw.mp4');
    await downloadFromS3(process.env.AWS_S3_BUCKET_RAW ?? '', rawVideoS3Key, rawPath);

    await updateJobProgress(jobId, 10, 'Analyzing video');
    const metadata = await probeVideo(rawPath);

    await updateJobProgress(jobId, 20, 'Transcribing audio');
    const transcription = await transcribeAudio(rawPath, jobId);

    await updateJobProgress(jobId, 35, 'AI scene analysis');
    const editDecision = await analyzeScene(rawPath, metadata, transcription, options, jobId);

    await updateJobProgress(jobId, 50, 'Cutting clips');
    const clipPaths: string[] = [];
    for (let i = 0; i < editDecision.clips.length; i += 1) {
      const clip = editDecision.clips[i]!;
      const clipPath = path.join(workDir, `clip${i}.mp4`);
      await cutClip(rawPath, clip.startTime, clip.endTime, clipPath);
      clipPaths.push(clipPath);
    }

    await updateJobProgress(jobId, 60, 'Assembling reel');
    const assembledPath = path.join(workDir, 'assembled.mp4');
    await assembleClips(clipPaths, assembledPath);

    let captionPath: string | null = null;
    if (options.includeCaptions) {
      await updateJobProgress(jobId, 70, 'Generating captions');
      captionPath = path.join(workDir, 'captions.ass');
      await generateASS(transcription.segments, captionPath);
    }

    if (options.includeVoiceover) {
      await updateJobProgress(jobId, 75, 'Generating voiceover');
      const voPath = path.join(workDir, 'voiceover.mp3');
      await generateVoiceover(editDecision.hooks, voPath);
    }

    await updateJobProgress(jobId, 75, 'Encoding final reel');
    const finalPath = path.join(workDir, 'final.mp4');
    await encodeReelFinal(assembledPath, captionPath, finalPath, async (pct) => {
      const mapped = 75 + Math.floor(pct * 0.15);
      await updateJobProgress(jobId, mapped, 'Encoding final reel');
    });

    await updateJobProgress(jobId, 92, 'Generating thumbnail');
    const thumbPath = path.join(workDir, 'thumb.jpg');
    await generateThumbnailFrame(rawPath, 2, thumbPath);

    await updateJobProgress(jobId, 97, 'Uploading to cloud');
    const exportKey = `exports/${projectId}/${jobId}/final.mp4`;
    const thumbKey = `exports/${projectId}/${jobId}/thumb.jpg`;
    const resultUrl = await uploadToS3(finalPath, process.env.AWS_S3_BUCKET_EXPORTS ?? '', exportKey, 'video/mp4');
    const thumbUrl = await uploadToS3(thumbPath, process.env.AWS_S3_BUCKET_EXPORTS ?? '', thumbKey, 'image/jpeg');

    await updateJobCompleted(jobId, resultUrl);
    await updateProjectReady(projectId, thumbUrl);
    logger.log(jobId, 'complete', `Reel ready: ${resultUrl}`);
  } catch (err) {
    logger.error(jobId, 'error', err);
    await updateJobFailed(jobId, err instanceof Error ? err.message : 'Unknown error');
    throw err;
  } finally {
    await cleanupJob(jobId);
  }
}, {
  connection,
  concurrency: 2,
  limiter: { max: 4, duration: 60000 },
});

worker.on('completed', (job) => logger.log(job.id ?? 'unknown', 'worker', 'Job completed'));
worker.on('failed', (job, err) => logger.error(job?.id ?? 'unknown', 'worker', err));
worker.on('error', (err) => logger.error('worker', 'redis', err));

export default worker;
