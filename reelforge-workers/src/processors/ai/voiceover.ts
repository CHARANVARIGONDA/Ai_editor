import { generateVoiceover as generateElevenLabsVoiceover } from '../../services/elevenlabs';
import logger from '../../utils/logger';

export async function generateVoiceover(hooks: string[], outputPath: string): Promise<void> {
  const hook = hooks[0] ?? '';
  await generateElevenLabsVoiceover(hook, outputPath);
  logger.log('voiceover', 'ai', `Voiceover created for hook: ${hook}`);
}
