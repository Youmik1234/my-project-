import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { questions } from "./questions";
import session from "express-session";
import MemoryStore from "memorystore";
import OpenAI from "openai";

const SessionStore = MemoryStore(session);

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

declare module 'express-session' {
  interface SessionData {
    username: string;
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.use(session({
    secret: process.env.SESSION_SECRET || "study",
    resave: false,
    saveUninitialized: false,
    store: new SessionStore({ checkPeriod: 86400000 }),
    cookie: { secure: app.get('env') === 'production' }
  }));

  app.post(api.session.login.path, (req, res) => {
    try {
      const { username } = api.session.login.input.parse(req.body);
      req.session.username = username;
      res.json({ message: "Logged in" });
    } catch (e) {
       res.status(400).json({ message: "Invalid input" });
    }
  });

  app.post(api.quiz.start.path, async (req, res) => {
    try {
        const { subject } = api.quiz.start.input.parse(req.body);
        const username = req.session.username || "Guest";
        
        const subjectQuestions = (questions as any)[subject];
        if (!subjectQuestions) {
            return res.status(400).json({ message: "Invalid subject" });
        }
        
        // Pick 5 random questions
        const shuffled = [...subjectQuestions].sort(() => 0.5 - Math.random());
        const selected = shuffled.slice(0, 5);
        
        const quizSession = await storage.createQuizSession({
          username,
          subject,
          questions: selected.map(q => q.q),
          correctAnswers: selected.map(q => q.a)
        });

        res.json({
            quizId: quizSession.id,
            questions: selected.map(q => q.q),
            subject: subject
        });
    } catch (e) {
        res.status(400).json({ message: "Invalid input" });
    }
  });

  app.post(api.quiz.submit.path, async (req, res) => {
    try {
        const { quizId, answers } = api.quiz.submit.input.parse(req.body);
        const quizSession = await storage.getQuizSession(quizId);
        
        if (!quizSession || quizSession.isCompleted) {
             return res.status(400).json({ message: "Invalid or completed quiz session" });
        }

        const prompt = `You are a strict college examiner.
Only give marks if the student's answer is scientifically and technically correct.
Do NOT be polite.
If the answer is wrong, give 0.

For each question:
Give marks out of 10.
Then give a final total out of 50.
Then list weak topics.

Questions and answers:
`;

        let fullPrompt = prompt;
        quizSession.questions.forEach((q: string, i: number) => {
          fullPrompt += `\nQuestion: ${q}\nCorrect Answer: ${quizSession.correctAnswers[i]}\nStudent Answer: ${answers[i] || "No answer"}\n`;
        });

        fullPrompt += `\nReturn output in this format:
Q1: marks/10
Q2: marks/10
Q3: marks/10
Q4: marks/10
Q5: marks/10
Total: xx/50
Weak Topics: comma separated`;

        const response = await openai.chat.completions.create({
          model: "gpt-4o",
          messages: [{ role: "user", content: fullPrompt }],
        });

        const output = response.choices[0].message.content || "";
        
        // Parse output
        const totalMatch = output.match(/Total:\s*(\d+)\/50/i);
        const weakTopicsMatch = output.match(/Weak Topics:\s*(.*)/i);
        
        const score = totalMatch ? Math.min(50, Math.max(0, parseInt(totalMatch[1]))) : 0;
        const weakTopicsText = weakTopicsMatch ? weakTopicsMatch[1].trim() : "";
        const weakTopics = weakTopicsText ? weakTopicsText.split(",").map(s => s.trim()).filter(s => s.length > 0) : [];

        await storage.createResult({
            username: quizSession.username,
            subject: quizSession.subject,
            score
        });

        await storage.completeQuizSession(quizId);
    
        res.json({
            score,
            feedback: output,
            weakTopics
        });
    } catch (e) {
        console.error("Quiz submission error:", e);
        res.status(500).json({ message: "Evaluation failed" });
    }
  });

  app.get(api.results.list.path, async (req, res) => {
      const resultsList = await storage.getResults();
      res.json(resultsList);
  });

  return httpServer;
}
