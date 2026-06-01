import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import openaiClient from '../../services/openai';
import type { TranscriptionResult } from '../../types';
import { retry } from '../../utils/retry';
import logger from '../../utils/logger';

async function extractAudio(videoPath: string, audioPath: string): Promise<void> {
  fs.mkdirSync(path.dirname(audioPath), { recursive: true });
  await new Promise<void>((resolve, reject) => {
    const args = ['-i', videoPath, '-vn', '-acodec', 'pcm_s16le', '-ar', '16000', '-ac', '1', '-y', audioPath];
    const child = spawn(process.env.FFMPEG_PATH ?? '/usr/bin/ffmpeg', args);
    let stderr = '';
    child.stderr.on('data', (chunk) => { stderr += String(chunk); });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`Audio extraction failed with code ${code}: ${stderr}`));
    });
  });
}

type WhisperSegment = {
  start?: number;
  end?: number;
  text?: string;
  words?: Array<{ word?: string; start?: number; end?: number }>;
};

type WhisperVerbose = {
  text?: string;
  segments?: WhisperSegment[];
};

export async function transcribeAudio(videoPath: string, jobId: string): Promise<TranscriptionResult> {
  const audioPath = path.join(process.env.TMP_DIR ?? '/tmp/reelforge', jobId, 'audio.wav');
  logger.log(jobId, 'transcribe', 'Starting audio extraction');
  await extractAudio(videoPath, audioPath);

  try {
    const response = await retry(async () => openaiClient.audio.transcriptions.create({
      model: 'whisper-1',
      file: fs.createReadStream(audioPath),
      response_format: 'verbose_json',
      timestamp_granularities: ['word', 'segment'],
    }), 3, 3000) as WhisperVerbose;

    return {
      fullText: response.text ?? '',
      segments: (response.segments ?? []).map((segment) => ({
        start: segment.start ?? 0,
        end: segment.end ?? 0,
        text: segment.text ?? '',
        words: (segment.words ?? []).map((word) => ({
          word: word.word ?? '',
          start: word.start ?? 0,
          end: word.end ?? 0,
        })),
      })),
    };
  } finally {
    await fs.promises.rm(audioPath, { force: true });
  }
}
