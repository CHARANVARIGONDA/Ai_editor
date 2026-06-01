import { z } from 'zod';
import { chatComplete } from '../../services/openai';
import type { TranscriptionResult } from '../../types';
import { retry } from '../../utils/retry';

const hooksSchema = z.object({
  hooks: z.array(z.string()),
  hashtags: z.array(z.string()),
  cta: z.string(),
});

export async function generateHooks(transcription: TranscriptionResult, mood: string): Promise<{ hooks: string[]; hashtags: string[]; cta: string }> {
  const transcript = transcription.segments.map((segment) => segment.text).join(' ');
  const content = await retry(async () => chatComplete([
    { role: 'system', content: 'You are a viral content strategist for TikTok and Instagram Reels.' },
    {
      role: 'user',
      content: `Given this video transcript and mood, generate:
- 5 viral hook phrases (first 3 seconds caption to hook viewers, under 8 words each)
- 15 trending hashtags relevant to content (without # symbol)
- 1 strong call-to-action phrase
Return ONLY valid JSON: { hooks: string[], hashtags: string[], cta: string }

Mood: ${mood}
Transcript: ${transcript}`,
    },
  ], { type: 'json_object' }), 3, 2000);

  return hooksSchema.parse(JSON.parse(content));
}
