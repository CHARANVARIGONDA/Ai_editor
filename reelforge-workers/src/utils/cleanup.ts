import fs from 'node:fs/promises';
import path from 'node:path';
import logger from './logger';

export async function cleanupJob(jobId: string): Promise<void> {
  const root = process.env.TMP_DIR ?? '/tmp/reelforge';
  const dir = path.join(root, jobId);
  await fs.rm(dir, { recursive: true, force: true });
  logger.log(jobId, 'cleanup', `Cleanup completed for ${dir}`);
}
