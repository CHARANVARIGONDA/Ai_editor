import {
  timestamp,
  pgTable,
  text,
  primaryKey,
  integer,
  uuid,
  numeric,
  jsonb,
} from "drizzle-orm/pg-core"
import { relations } from "drizzle-orm"
import type { AdapterAccountType } from "next-auth/adapters"

export const users = pgTable("user", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name"),
  email: text("email").unique(),
  emailVerified: timestamp("emailVerified", { mode: "date" }),
  image: text("image"),
  plan: text("plan").default('free'),
  stripeCustomerId: text("stripeCustomerId"),
  createdAt: timestamp("createdAt").defaultNow(),
})

export const accounts = pgTable(
  "account",
  {
    userId: uuid("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").$type<AdapterAccountType>().notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("providerAccountId").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (account) => [
    primaryKey({ columns: [account.provider, account.providerAccountId] }),
  ]
)

export const sessions = pgTable("session", {
  sessionToken: text("sessionToken").primaryKey(),
  userId: uuid("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { mode: "date" }).notNull(),
})

export const verificationTokens = pgTable(
  "verificationToken",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", { mode: "date" }).notNull(),
  },
  (verificationToken) => [
    primaryKey({ columns: [verificationToken.identifier, verificationToken.token] }),
  ]
)

export const projects = pgTable("project", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title"),
  status: text("status").default('draft'),
  thumbnailUrl: text("thumbnailUrl"),
  timelineJson: jsonb("timelineJson"),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow(),
})

export const assets = pgTable("asset", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("projectId").notNull().references(() => projects.id, { onDelete: "cascade" }),
  type: text("type"),
  s3Key: text("s3Key"),
  s3Bucket: text("s3Bucket"),
  duration: numeric("duration"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("createdAt").defaultNow(),
})

export const jobs = pgTable("job", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("projectId").references(() => projects.id),
  type: text("type"),
  status: text("status").default('pending'),
  progress: integer("progress").default(0),
  resultUrl: text("resultUrl"),
  error: text("error"),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow(),
})

export const exports = pgTable("export", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("projectId").references(() => projects.id),
  cdnUrl: text("cdnUrl"),
  s3Key: text("s3Key"),
  format: text("format").default('mp4'),
  resolution: text("resolution").default('1080x1920'),
  createdAt: timestamp("createdAt").defaultNow(),
})

export const musicTracks = pgTable("musicTrack", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title"),
  artist: text("artist"),
  moodTags: text("moodTags").array(),
  bpm: integer("bpm"),
  duration: integer("duration"),
  s3Key: text("s3Key"),
  licenseType: text("licenseType").default('royalty_free'),
})

export const projectsRelations = relations(projects, ({ many }) => ({
  assets: many(assets),
  jobs: many(jobs),
}))

export const assetsRelations = relations(assets, ({ one }) => ({
  project: one(projects, {
    fields: [assets.projectId],
    references: [projects.id],
  }),
}))

export const jobsRelations = relations(jobs, ({ one }) => ({
  project: one(projects, {
    fields: [jobs.projectId],
    references: [projects.id],
  }),
}))
