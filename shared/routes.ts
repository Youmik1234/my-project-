import { z } from 'zod';

export const api = {
  session: {
    login: {
      method: 'POST' as const,
      path: '/api/login',
      input: z.object({ username: z.string().min(1) }),
      responses: {
        200: z.object({ message: z.string() }),
      },
    },
  },
  quiz: {
    start: {
      method: 'POST' as const,
      path: '/api/quiz/start',
      input: z.object({ subject: z.string() }),
      responses: {
        200: z.object({
          quizId: z.number(),
          questions: z.array(z.string()),
          subject: z.string(),
        }),
      },
    },
    submit: {
      method: 'POST' as const,
      path: '/api/quiz/submit',
      input: z.object({
        quizId: z.number(),
        answers: z.array(z.string()),
      }),
      responses: {
        200: z.object({
          score: z.number(),
          feedback: z.string(),
          weakTopics: z.array(z.string()),
        }),
      },
    },
  },
  results: {
    list: {
      method: 'GET' as const,
      path: '/api/results',
      responses: {
        200: z.array(z.object({
          id: z.number(),
          username: z.string(),
          subject: z.string(),
          score: z.number(),
          createdAt: z.string().nullable().or(z.date()),
        }))
      }
    }
  }
};
