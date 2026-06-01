import { Worker } from 'bullmq';
import IORedis from 'ioredis';
import type { JobPayload } from '../types';
import logger from '../utils/logger';

const connection = new IORedis(process.env.REDIS_URL ?? 'redis://localhost:6379', { maxRetriesPerRequest: null });

const worker = new Worker<JobPayload>('export', async (job) => {
  logger.log(job.data.jobId, 'export-worker', 'Export worker placeholder received job');
}, { connection, concurrency: 2 });

worker.on('completed', (job) => logger.log(job.id ?? 'unknown', 'export-worker', 'Job completed'));
worker.on('failed', (job, err) => logger.error(job?.id ?? 'unknown', 'export-worker', err));
worker.on('error', (err) => logger.error('export-worker', 'redis', err));

export default worker;
