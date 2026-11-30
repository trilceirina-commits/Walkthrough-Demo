import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";

// One row per demo workspace. In the demo, each access code opens its own
// workspace, so a workspace's walkthroughs and sessions are only visible to
// people using that code. A district deployment would map its own sign-in
// accounts to rows here instead.
export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  accountKey: text("account_key").notNull().unique(),
  displayName: text("display_name"),
  role: text("role").notNull().default("observer"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export type User = typeof usersTable.$inferSelect;
