import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const results = pgTable("results", {
  id: serial("id").primaryKey(),
  username: text("username").notNull(),
  subject: text("subject").notNull(),
  score: integer("score").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertResultSchema = createInsertSchema(results).omit({ id: true, createdAt: true });

export type Result = typeof results.$inferSelect;
export type InsertResult = z.infer<typeof insertResultSchema>;
