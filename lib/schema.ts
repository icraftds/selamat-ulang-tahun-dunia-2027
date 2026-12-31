import { jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const wishes = pgTable("wishes", {
  id: uuid("id").primaryKey().defaultRandom(),
  from: text("sender").notNull(),
  to: text("recipient").notNull(),
  message: text("message").notNull(),
  goals: jsonb("goals").$type<string[]>().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Wish = typeof wishes.$inferSelect;
