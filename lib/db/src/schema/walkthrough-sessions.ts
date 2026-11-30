import {
  pgTable,
  text,
  serial,
  timestamp,
  integer,
  boolean,
} from "drizzle-orm/pg-core";
import { z } from "zod";
import { usersTable } from "./users";

export const walkthroughSessionsTable = pgTable("walkthrough_sessions", {
  id: serial("id").primaryKey(),

  title: text("title").notNull(),

  school: text("school"),
  observationType: text("observation_type"),

  frameworkDomain: text("framework_domain").notNull(),
  equityFocusDomain: text("equity_focus_domain"),
  pairedWithDomain5: boolean("paired_with_domain_5").notNull().default(false),
  bigRockLens: text("big_rock_lens").notNull().default("none"),

  facilitatorUserId: integer("facilitator_user_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),

  status: text("status").notNull().default("active"),
  purposeNotes: text("purpose_notes"),

  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const insertWalkthroughSessionSchema = z.object({
  title: z.string().min(1, "Title is required"),
  school: z.string().nullable().optional(),
  observationType: z.string().nullable().optional(),
  frameworkDomain: z.string().min(1, "Framework area is required"),
  equityFocusDomain: z.string().nullable().optional(),
  pairedWithDomain5: z.boolean().optional(),
  bigRockLens: z.string().optional(),
  purposeNotes: z.string().nullable().optional(),
});

export type InsertWalkthroughSession = z.infer<typeof insertWalkthroughSessionSchema>;
export type WalkthroughSession = typeof walkthroughSessionsTable.$inferSelect;
