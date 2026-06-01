import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { z } from 'zod';
import openaiClient from '../../services/openai';
import type { EditDecision, JobPayload, TranscriptionResult, VideoMetadata } from '../../types';
import { retry } from '../../utils/retry';

const editDecisionSchema = z.object({
  clips: z.array(z.object({
    startTime: z.number(),
    endTime: z.number(),
    reason: z.string(),
    energyScore: z.number(),
  })),
  overallMood: z.string(),
  paceStyle: z.enum(['fast', 'medium', 'slow']),
  recommendedMusic: z.object({
    mood: z.string(),
    bpm: z.number(),
    energy: z.string(),
  }),
  hooks: z.array(z.string()),
  titles: z.array(z.string()),
  hashtags: z.array(z.string()),
});

async function extractFrames(videoPath: string, metadata: VideoMetadata, jobId: string): Promise<string[]> {
  const dir = path.join(process.env.TMP_DIR ?? '/tmp/reelforge', jobId);
  fs.mkdirSync(dir, { recursive: true });
  const interval = Math.max(1, Math.floor(metadata.duration / 8));
  const pattern = path.join(dir, 'frame%d.jpg');

  await new Promise<void>((resolve, reject) => {
    const args = ['-i', videoPath, '-vf', `fps=1/${interval}`, '-vframes', '8', '-y', pattern];
    const child = spawn(process.env.FFMPEG_PATH ?? '/usr/bin/ffmpeg', args);
    let stderr = '';
    child.stderr.on('data', (chunk) => { stderr += String(chunk); });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`Frame extraction failed with code ${code}: ${stderr}`));
    });
  });

  return Array.from({ length: 8 }, (_, index) => path.join(dir, `frame${index + 1}.jpg`)).filter(fs.existsSync);
}

function extractJson(text: string): string {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) {
    throw new Error('AI scene analysis did not return JSON');
  }
  return text.slice(start, end + 1);
}

export async function analyzeScene(
  videoPath: string,
  metadata: VideoMetadata,
  transcription: TranscriptionResult,
  options: JobPayload['options'],
  jobId: string,
): Promise<EditDecision> {
  const frames = await extractFrames(videoPath, metadata, jobId);

  try {
    const imageBlocks = frames.map((framePath) => ({
      type: 'image_url' as const,
      image_url: { url: `data:image/jpeg;base64,${fs.readFileSync(framePath).toString('base64')}` },
    }));

    const system = `You are an expert viral short-form video editor for Instagram Reels and TikTok.
Analyze the video frames and transcript carefully.
Select the most engaging clips that total approximately ${options.targetDuration} seconds.
Prioritize: strong emotional moments, clear speech, high energy visuals, hooks.
Return ONLY a valid JSON object with NO other text matching this exact schema:
{
  clips: [{ startTime: number, endTime: number, reason: string, energyScore: number }],
  overallMood: string,
  paceStyle: 'fast' | 'medium' | 'slow',
  recommendedMusic: { mood: string, bpm: number, energy: string },
  hooks: string[],
  titles: string[],
  hashtags: string[]
}
hooks must be 3 viral hook phrases under 10 words each.
titles must be 3 catchy titles under 8 words each.
hashtags must be exactly 10 relevant hashtags without the # symbol.`;

    const transcriptText = transcription.segments.map((segment) => `[${segment.start}-${segment.end}] ${segment.text}`).join('\n');
    const response = await retry(async () => openaiClient.chat.completions.create({
      model: 'gpt-4o',
      max_tokens: 4000,
      messages: [
        { role: 'system', content: system },
        {
          role: 'user',
          content: [
            ...imageBlocks,
            {
              type: 'text',
              text: `Transcript:\n${transcriptText}\n\nDuration: ${metadata.duration}s\nStyle: ${options.style}\nMusic mood: ${options.musicMood}`,
            },
          ],
        },
      ],
    }), 3, 5000);

    const content = response.choices[0]?.message.content ?? '';
    return editDecisionSchema.parse(JSON.parse(extractJson(content)));
  } finally {
    await Promise.all(frames.map((frame) => fs.promises.rm(frame, { force: true })));
  }
}
