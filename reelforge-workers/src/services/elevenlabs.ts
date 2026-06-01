import axios from 'axios';
import fs from 'node:fs';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import logger from '../utils/logger';

const defaultVoiceId = '21m00Tcm4TlvDq8ikWAM';

export async function generateVoiceover(text: string, outputPath: string): Promise<void> {
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  const response = await axios.post(
    `https://api.elevenlabs.io/v1/text-to-speech/${defaultVoiceId}`,
    {
      text,
      model_id: 'eleven_monolingual_v1',
      voice_settings: { stability: 0.5, similarity_boost: 0.75 },
    },
    {
      headers: {
        'xi-api-key': process.env.ELEVENLABS_API_KEY ?? '',
        'Content-Type': 'application/json',
      },
      responseType: 'stream',
    },
  );

  await pipeline(response.data, fs.createWriteStream(outputPath));
  logger.log('elevenlabs', 'voiceover', `Voiceover generated -> ${outputPath}`);
}
