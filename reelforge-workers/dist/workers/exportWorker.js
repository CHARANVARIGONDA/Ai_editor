"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const bullmq_1 = require("bullmq");
const ioredis_1 = __importDefault(require("ioredis"));
const logger_1 = __importDefault(require("../utils/logger"));
const connection = new ioredis_1.default(process.env.REDIS_URL ?? 'redis://localhost:6379', { maxRetriesPerRequest: null });
const worker = new bullmq_1.Worker('export', async (job) => {
    logger_1.default.log(job.data.jobId, 'export-worker', 'Export worker placeholder received job');
}, { connection, concurrency: 2 });
worker.on('completed', (job) => logger_1.default.log(job.id ?? 'unknown', 'export-worker', 'Job completed'));
worker.on('failed', (job, err) => logger_1.default.error(job?.id ?? 'unknown', 'export-worker', err));
worker.on('error', (err) => logger_1.default.error('export-worker', 'redis', err));
exports.default = worker;
