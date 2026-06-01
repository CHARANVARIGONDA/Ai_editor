"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const bullmq_1 = require("bullmq");
const ioredis_1 = __importDefault(require("ioredis"));
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
const db_1 = require("../services/db");
const s3_1 = require("../services/s3");
const probe_1 = require("../processors/ffmpeg/probe");
const transcribe_1 = require("../processors/ai/transcribe");
const analyzeScene_1 = require("../processors/ai/analyzeScene");
const cut_1 = require("../processors/ffmpeg/cut");
const assemble_1 = require("../processors/ffmpeg/assemble");
const captions_1 = require("../processors/ffmpeg/captions");
const encode_1 = require("../processors/ffmpeg/encode");
const voiceover_1 = require("../processors/ai/voiceover");
const cleanup_1 = require("../utils/cleanup");
const logger_1 = __importDefault(require("../utils/logger"));
const connection = new ioredis_1.default(process.env.REDIS_URL ?? 'redis://localhost:6379', { maxRetriesPerRequest: null });
const worker = new bullmq_1.Worker('video-processing', async (job) => {
    const payload = job.data;
    const { jobId, projectId, rawVideoS3Key, options } = payload;
    const workDir = node_path_1.default.join(process.env.TMP_DIR ?? '/tmp/reelforge', jobId);
    node_fs_1.default.mkdirSync(workDir, { recursive: true });
    try {
        await (0, db_1.updateJobProgress)(jobId, 5, 'Downloading video');
        const rawPath = node_path_1.default.join(workDir, 'raw.mp4');
        await (0, s3_1.downloadFromS3)(process.env.AWS_S3_BUCKET_RAW ?? '', rawVideoS3Key, rawPath);
        await (0, db_1.updateJobProgress)(jobId, 10, 'Analyzing video');
        const metadata = await (0, probe_1.probeVideo)(rawPath);
        await (0, db_1.updateJobProgress)(jobId, 20, 'Transcribing audio');
        const transcription = await (0, transcribe_1.transcribeAudio)(rawPath, jobId);
        await (0, db_1.updateJobProgress)(jobId, 35, 'AI scene analysis');
        const editDecision = await (0, analyzeScene_1.analyzeScene)(rawPath, metadata, transcription, options, jobId);
        await (0, db_1.updateJobProgress)(jobId, 50, 'Cutting clips');
        const clipPaths = [];
        for (let i = 0; i < editDecision.clips.length; i += 1) {
            const clip = editDecision.clips[i];
            const clipPath = node_path_1.default.join(workDir, `clip${i}.mp4`);
            await (0, cut_1.cutClip)(rawPath, clip.startTime, clip.endTime, clipPath);
            clipPaths.push(clipPath);
        }
        await (0, db_1.updateJobProgress)(jobId, 60, 'Assembling reel');
        const assembledPath = node_path_1.default.join(workDir, 'assembled.mp4');
        await (0, assemble_1.assembleClips)(clipPaths, assembledPath);
        let captionPath = null;
        if (options.includeCaptions) {
            await (0, db_1.updateJobProgress)(jobId, 70, 'Generating captions');
            captionPath = node_path_1.default.join(workDir, 'captions.ass');
            await (0, captions_1.generateASS)(transcription.segments, captionPath);
        }
        if (options.includeVoiceover) {
            await (0, db_1.updateJobProgress)(jobId, 75, 'Generating voiceover');
            const voPath = node_path_1.default.join(workDir, 'voiceover.mp3');
            await (0, voiceover_1.generateVoiceover)(editDecision.hooks, voPath);
        }
        await (0, db_1.updateJobProgress)(jobId, 75, 'Encoding final reel');
        const finalPath = node_path_1.default.join(workDir, 'final.mp4');
        await (0, encode_1.encodeReelFinal)(assembledPath, captionPath, finalPath, async (pct) => {
            const mapped = 75 + Math.floor(pct * 0.15);
            await (0, db_1.updateJobProgress)(jobId, mapped, 'Encoding final reel');
        });
        await (0, db_1.updateJobProgress)(jobId, 92, 'Generating thumbnail');
        const thumbPath = node_path_1.default.join(workDir, 'thumb.jpg');
        await (0, encode_1.generateThumbnail)(rawPath, 2, thumbPath);
        await (0, db_1.updateJobProgress)(jobId, 97, 'Uploading to cloud');
        const exportKey = `exports/${projectId}/${jobId}/final.mp4`;
        const thumbKey = `exports/${projectId}/${jobId}/thumb.jpg`;
        const resultUrl = await (0, s3_1.uploadToS3)(finalPath, process.env.AWS_S3_BUCKET_EXPORTS ?? '', exportKey, 'video/mp4');
        const thumbUrl = await (0, s3_1.uploadToS3)(thumbPath, process.env.AWS_S3_BUCKET_EXPORTS ?? '', thumbKey, 'image/jpeg');
        await (0, db_1.updateJobCompleted)(jobId, resultUrl);
        await (0, db_1.updateProjectReady)(projectId, thumbUrl);
        logger_1.default.log(jobId, 'complete', `Reel ready: ${resultUrl}`);
    }
    catch (err) {
        logger_1.default.error(jobId, 'error', err);
        await (0, db_1.updateJobFailed)(jobId, err instanceof Error ? err.message : 'Unknown error');
        throw err;
    }
    finally {
        await (0, cleanup_1.cleanupJob)(jobId);
    }
}, {
    connection,
    concurrency: 2,
    limiter: { max: 4, duration: 60000 },
});
worker.on('completed', (job) => logger_1.default.log(job.id ?? 'unknown', 'worker', 'Job completed'));
worker.on('failed', (job, err) => logger_1.default.error(job?.id ?? 'unknown', 'worker', err));
worker.on('error', (err) => logger_1.default.error('worker', 'redis', err));
exports.default = worker;
