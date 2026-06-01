import { Queue } from 'bullmq';
import IORedis from 'ioredis';
import type { JobPayload } from '../types';

const connection = new IORedis(process.env.REDIS_URL ?? 'redis://localhost:6379', { maxRetriesPerRequest: null });

export const aiQueue = new Queue<JobPayload>('ai-tasks', { connection });

export async function addAIJob(payload: JobPayload): Promise<void> {
  await aiQueue.add(payload.jobId, payload, {
    attempts: 3,
    backoff: { type: 'exponential', delay: 5000 },
    removeOnComplete: true,
    removeOnFail: false,
  });
}
