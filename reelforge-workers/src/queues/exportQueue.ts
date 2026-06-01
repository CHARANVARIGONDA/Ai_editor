import { Queue } from 'bullmq';
import IORedis from 'ioredis';
import type { JobPayload } from '../types';

const connection = new IORedis(process.env.REDIS_URL ?? 'redis://localhost:6379', { maxRetriesPerRequest: null });

export const exportQueue = new Queue<JobPayload>('export', { connection });

export async function addExportJob(payload: JobPayload): Promise<void> {
  await exportQueue.add(payload.jobId, payload, {
    attempts: 3,
    backoff: { type: 'exponential', delay: 5000 },
    removeOnComplete: true,
    removeOnFail: false,
  });
}
