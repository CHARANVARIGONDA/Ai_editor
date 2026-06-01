import { drizzle } from 'drizzle-orm/postgres-js';
import { eq } from 'drizzle-orm';
import { boolean, integer, jsonb, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import postgres from 'postgres';

const databaseUrl = process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@localhost:5432/reelforge';
const queryClient = postgres(databaseUrl, { max: 5 });

export const db = drizzle(queryClient);

export const jobs = pgTable('jobs', {
  id: uuid('id').primaryKey(),
  projectId: uuid('project_id').notNull(),
  userId: uuid('user_id').notNull(),
  status: text('status').notNull(),
  progress: integer('progress').notNull().default(0),
  step: text('step'),
  resultUrl: text('result_url'),
  error: text('error'),
  payload: jsonb('payload'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const projects = pgTable('projects', {
  id: uuid('id').primaryKey(),
  userId: uuid('user_id').notNull(),
  status: text('status').notNull(),
  title: text('title'),
  thumbnailUrl: text('thumbnail_url'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const assets = pgTable('assets', {
  id: uuid('id').primaryKey(),
  projectId: uuid('project_id').notNull(),
  userId: uuid('user_id').notNull(),
  type: text('type').notNull(),
  s3Key: text('s3_key').notNull(),
  url: text('url'),
  contentType: text('content_type'),
  size: integer('size'),
  isReady: boolean('is_ready').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export async function updateJobProgress(jobId: string, progress: number, step: string): Promise<void> {
  await db.update(jobs).set({ progress, step, status: 'active', updatedAt: new Date() }).where(eq(jobs.id, jobId));
}

export async function updateJobCompleted(jobId: string, resultUrl: string): Promise<void> {
  await db.update(jobs).set({ status: 'completed', progress: 100, resultUrl, updatedAt: new Date() }).where(eq(jobs.id, jobId));
}

export async function updateJobFailed(jobId: string, error: string): Promise<void> {
  await db.update(jobs).set({ status: 'failed', error, updatedAt: new Date() }).where(eq(jobs.id, jobId));
}

export async function updateProjectReady(projectId: string, thumbnailUrl: string): Promise<void> {
  await db.update(projects).set({ status: 'ready', thumbnailUrl, updatedAt: new Date() }).where(eq(projects.id, projectId));
}
