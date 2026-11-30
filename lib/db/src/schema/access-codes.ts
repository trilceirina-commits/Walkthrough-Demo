import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";

// Access codes for the demo. Only a SHA-256 hash of each code is stored, so a
// code must be copied when it is created; it cannot be shown again later.
export const accessCodesTable = pgTable("access_codes", {
  id: serial("id").primaryKey(),
  codeHash: text("code_hash").notNull().unique(),
  label: text("label").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  maxAiCalls: integer("max_ai_calls").notNull().default(25),
  aiCallsUsed: integer("ai_calls_used").notNull().default(0),
  revokedAt: timestamp("revoked_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type AccessCode = typeof accessCodesTable.$inferSelect;
