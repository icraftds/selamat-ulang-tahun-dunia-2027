import { index, jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const wishes = pgTable("wishes", {
  id: uuid("id").primaryKey().defaultRandom(),
  from: text("sender").notNull(),
  to: text("recipient").notNull(),
  message: text("message").notNull(),
  goals: jsonb("goals").$type<string[]>().notNull().default([]),
  contact: text("contact"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [index("wishes_created_at_id_idx").on(table.createdAt.desc(), table.id.desc())]);

export type Wish = typeof wishes.$inferSelect;
