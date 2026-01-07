import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { questions } from "./questions";
import { z } from "zod";
import session from "express-session";
import MemoryStore from "memorystore";

const SessionStore = MemoryStore(session);

declare module 'express-session' {
  interface SessionData {
    username: string;
    subject: string;
    correctAnswer: string;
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

  app.post(api.quiz.start.path, (req, res) => {
    try {
        const { subject } = api.quiz.start.input.parse(req.body);
        
        // Pick random question
        const subjectQuestions = questions[subject];
        if (!subjectQuestions) {
            return res.status(400).json({ message: "Invalid subject" });
        }
        
        const randomQ = subjectQuestions[Math.floor(Math.random() * subjectQuestions.length)];
        
        req.session.subject = subject;
        req.session.correctAnswer = randomQ.a;
        req.session.save(); // Ensure session is saved

        res.json({
            question: randomQ.q,
            subject: subject
        });
    } catch (e) {
        res.status(400).json({ message: "Invalid input" });
    }
  });

  app.post(api.quiz.submit.path, async (req, res) => {
    try {
        const { answer } = api.quiz.submit.input.parse(req.body);
        const correctAnswer = req.session.correctAnswer;
        const subject = req.session.subject;
        const username = req.session.username || "Guest";
        
        if (!correctAnswer || !subject) {
             return res.status(400).json({ message: "No active quiz" });
        }
    
        let score = 0;
        // Simple inclusion check as per python code: if correct in user_answer
        if (answer.toLowerCase().includes(correctAnswer.toLowerCase())) {
            score = 10;
        }
    
        // Save result
        await storage.createResult({
            username,
            subject,
            score
        });
    
        res.json({
            score,
            correctAnswer,
            weakArea: score === 0 ? "Revise " + subject : "Good job!"
        });
    } catch (e) {
        res.status(400).json({ message: "Invalid input" });
    }
  });

  app.get(api.results.list.path, async (req, res) => {
      const results = await storage.getResults();
      res.json(results);
  });

  return httpServer;
}
