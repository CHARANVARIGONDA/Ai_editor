"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.assets = exports.projects = exports.jobs = exports.db = void 0;
exports.updateJobProgress = updateJobProgress;
exports.updateJobCompleted = updateJobCompleted;
exports.updateJobFailed = updateJobFailed;
exports.updateProjectReady = updateProjectReady;
const postgres_js_1 = require("drizzle-orm/postgres-js");
const drizzle_orm_1 = require("drizzle-orm");
const pg_core_1 = require("drizzle-orm/pg-core");
const postgres_1 = __importDefault(require("postgres"));
const databaseUrl = process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@localhost:5432/reelforge';
const queryClient = (0, postgres_1.default)(databaseUrl, { max: 5 });
exports.db = (0, postgres_js_1.drizzle)(queryClient);
exports.jobs = (0, pg_core_1.pgTable)('jobs', {
    id: (0, pg_core_1.uuid)('id').primaryKey(),
    projectId: (0, pg_core_1.uuid)('project_id').notNull(),
    userId: (0, pg_core_1.uuid)('user_id').notNull(),
    status: (0, pg_core_1.text)('status').notNull(),
    progress: (0, pg_core_1.integer)('progress').notNull().default(0),
    step: (0, pg_core_1.text)('step'),
    resultUrl: (0, pg_core_1.text)('result_url'),
    error: (0, pg_core_1.text)('error'),
    payload: (0, pg_core_1.jsonb)('payload'),
    createdAt: (0, pg_core_1.timestamp)('created_at').notNull().defaultNow(),
    updatedAt: (0, pg_core_1.timestamp)('updated_at').notNull().defaultNow(),
});
exports.projects = (0, pg_core_1.pgTable)('projects', {
    id: (0, pg_core_1.uuid)('id').primaryKey(),
    userId: (0, pg_core_1.uuid)('user_id').notNull(),
    status: (0, pg_core_1.text)('status').notNull(),
    title: (0, pg_core_1.text)('title'),
    thumbnailUrl: (0, pg_core_1.text)('thumbnail_url'),
    createdAt: (0, pg_core_1.timestamp)('created_at').notNull().defaultNow(),
    updatedAt: (0, pg_core_1.timestamp)('updated_at').notNull().defaultNow(),
});
exports.assets = (0, pg_core_1.pgTable)('assets', {
    id: (0, pg_core_1.uuid)('id').primaryKey(),
    projectId: (0, pg_core_1.uuid)('project_id').notNull(),
    userId: (0, pg_core_1.uuid)('user_id').notNull(),
    type: (0, pg_core_1.text)('type').notNull(),
    s3Key: (0, pg_core_1.text)('s3_key').notNull(),
    url: (0, pg_core_1.text)('url'),
    contentType: (0, pg_core_1.text)('content_type'),
    size: (0, pg_core_1.integer)('size'),
    isReady: (0, pg_core_1.boolean)('is_ready').notNull().default(false),
    createdAt: (0, pg_core_1.timestamp)('created_at').notNull().defaultNow(),
    updatedAt: (0, pg_core_1.timestamp)('updated_at').notNull().defaultNow(),
});
async function updateJobProgress(jobId, progress, step) {
    await exports.db.update(exports.jobs).set({ progress, step, status: 'active', updatedAt: new Date() }).where((0, drizzle_orm_1.eq)(exports.jobs.id, jobId));
}
async function updateJobCompleted(jobId, resultUrl) {
    await exports.db.update(exports.jobs).set({ status: 'completed', progress: 100, resultUrl, updatedAt: new Date() }).where((0, drizzle_orm_1.eq)(exports.jobs.id, jobId));
}
async function updateJobFailed(jobId, error) {
    await exports.db.update(exports.jobs).set({ status: 'failed', error, updatedAt: new Date() }).where((0, drizzle_orm_1.eq)(exports.jobs.id, jobId));
}
async function updateProjectReady(projectId, thumbnailUrl) {
    await exports.db.update(exports.projects).set({ status: 'ready', thumbnailUrl, updatedAt: new Date() }).where((0, drizzle_orm_1.eq)(exports.projects.id, projectId));
}
