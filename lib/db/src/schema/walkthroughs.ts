import {
  pgTable,
  text,
  serial,
  timestamp,
  integer,
  boolean,
  jsonb,
} from "drizzle-orm/pg-core";
import { z } from "zod";
import { usersTable } from "./users";
import { walkthroughSessionsTable } from "./walkthrough-sessions";

export const walkthroughsTable = pgTable("walkthroughs", {
  id: serial("id").primaryKey(),

  observerUserId: integer("observer_user_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),

  status: text("status").notNull().default("draft"),

  mode: text("mode").notNull(),
  length: text("length"),

  focusDomain: text("focus_domain"),
  pairedWithDomain5: boolean("paired_with_domain_5").notNull().default(false),

  school: text("school"),
  schoolLevel: text("school_level"),

  teacherIdentifier: text("teacher_identifier"),
  gradeLevel: text("grade_level"),
  subjectArea: text("subject_area"),
  courseOrClass: text("course_or_class"),

  observationDate: timestamp("observation_date", { withTimezone: true }),
  observationStartedAt: timestamp("observation_started_at", { withTimezone: true }),
  observationEndedAt: timestamp("observation_ended_at", { withTimezone: true }),

  selectedIndicators: jsonb("selected_indicators").notNull().default([]),
  selectedWatchFors: jsonb("selected_watch_fors").notNull().default([]),

  domainNotes: text("domain_notes"),
  evidenceNotes: text("evidence_notes"),
  nextStepNotes: text("next_step_notes"),

  aiSummary: text("ai_summary"),

  bigRockLens: text("big_rock_lens").notNull().default("none"),
  walkthroughPayload: jsonb("walkthrough_payload").notNull().default({}),

  sessionId: integer("session_id").references(() => walkthroughSessionsTable.id, { onDelete: "set null" }),

  submittedAt: timestamp("submitted_at", { withTimezone: true }),
  archivedAt: timestamp("archived_at", { withTimezone: true }),

  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const walkthroughInternalNotesTable = pgTable("walkthrough_internal_notes", {
  id: serial("id").primaryKey(),

  walkthroughId: integer("walkthrough_id")
    .notNull()
    .references(() => walkthroughsTable.id, { onDelete: "cascade" }),

  observerUserId: integer("observer_user_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),

  notes: text("notes"),

  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const insertWalkthroughSchema = z.object({
  status: z.enum(["draft", "submitted"]).default("draft"),

  mode: z.string(),
  length: z.string().nullable().optional(),

  focusDomain: z.string().nullable().optional(),
  pairedWithDomain5: z.boolean().optional(),

  school: z.string().nullable().optional(),
  schoolLevel: z.string().nullable().optional(),

  teacherIdentifier: z.string().nullable().optional(),
  gradeLevel: z.string().nullable().optional(),
  subjectArea: z.string().nullable().optional(),
  courseOrClass: z.string().nullable().optional(),

  observationDate: z.string().nullable().optional(),
  observationStartedAt: z.string().nullable().optional(),
  observationEndedAt: z.string().nullable().optional(),

  selectedIndicators: z.array(z.any()).optional(),
  selectedWatchFors: z.array(z.any()).optional(),

  domainNotes: z.string().nullable().optional(),
  evidenceNotes: z.string().nullable().optional(),
  nextStepNotes: z.string().nullable().optional(),

  bigRockLens: z.string().optional(),
  walkthroughPayload: z.record(z.unknown()).optional(),

  sessionId: z.number().nullable().optional(),

  internalNotes: z.string().nullable().optional(),
});

export type InsertWalkthrough = z.infer<typeof insertWalkthroughSchema>;
export type Walkthrough = typeof walkthroughsTable.$inferSelect;
export type WalkthroughInternalNote = typeof walkthroughInternalNotesTable.$inferSelect;