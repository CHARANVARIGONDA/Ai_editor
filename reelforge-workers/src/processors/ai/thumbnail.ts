import axios from 'axios';
import fs from 'node:fs';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import openaiClient from '../../services/openai';
import { retry } from '../../utils/retry';

export async function generateThumbnail(hooks: string[], mood: string, outputPath: string): Promise<void> {
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  const prompt = `Create a vertical 9:16 thumbnail for a viral ${mood} social media reel.
The thumbnail should visually represent: '${hooks[0] ?? 'viral moment'}'.
Style: bold, eye-catching, high contrast, suitable for Instagram Reels or TikTok.
No text overlaid. Clean, professional, viral aesthetic.`;

  await retry(async () => {
    const image = await openaiClient.images.generate({
      model: 'dall-e-3',
      prompt,
      size: '1024x1792',
      quality: 'standard',
      n: 1,
    });
    const url = image.data?.[0]?.url;
    if (!url) throw new Error('DALL-E did not return an image URL');
    const response = await axios.get(url, { responseType: 'stream' });
    await pipeline(response.data, fs.createWriteStream(outputPath));
  }, 2, 5000);
}
