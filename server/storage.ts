import { db } from "./db";
import { results, quizSessions, type InsertResult, type Result } from "@shared/schema";
import { desc, eq } from "drizzle-orm";

export interface IStorage {
  createResult(result: InsertResult): Promise<Result>;
  getResults(): Promise<Result[]>;
  createQuizSession(session: { username: string; subject: string; questions: string[]; correctAnswers: string[] }): Promise<any>;
  getQuizSession(id: number): Promise<any>;
  completeQuizSession(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async createResult(insertResult: InsertResult): Promise<Result> {
    const [result] = await db.insert(results).values(insertResult).returning();
    return result;
  }

  async getResults(): Promise<Result[]> {
    return await db.select().from(results).orderBy(desc(results.createdAt));
  }

  async createQuizSession(session: { username: string; subject: string; questions: string[]; correctAnswers: string[] }) {
    const [newSession] = await db.insert(quizSessions).values({
      ...session,
      isCompleted: 0
    }).returning();
    return newSession;
  }

  async getQuizSession(id: number) {
    const [session] = await db.select().from(quizSessions).where(eq(quizSessions.id, id));
    return session;
  }

  async completeQuizSession(id: number) {
    await db.update(quizSessions).set({ isCompleted: 1 }).where(eq(quizSessions.id, id));
  }
}

export const storage = new DatabaseStorage();
