import { Worker } from 'bullmq';
import IORedis from 'ioredis';
import type { JobPayload } from '../types';
import logger from '../utils/logger';

const connection = new IORedis(process.env.REDIS_URL ?? 'redis://localhost:6379', { maxRetriesPerRequest: null });

const worker = new Worker<JobPayload>('ai-tasks', async (job) => {
  logger.log(job.data.jobId, 'ai-worker', 'AI task worker placeholder received job');
}, { connection, concurrency: 2 });

worker.on('completed', (job) => logger.log(job.id ?? 'unknown', 'ai-worker', 'Job completed'));
worker.on('failed', (job, err) => logger.error(job?.id ?? 'unknown', 'ai-worker', err));
worker.on('error', (err) => logger.error('ai-worker', 'redis', err));

export default worker;
