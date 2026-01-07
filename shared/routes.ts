import { z } from 'zod';
import { insertResultSchema, results } from './schema';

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
          question: z.string(),
          subject: z.string(),
        }),
      },
    },
    submit: {
      method: 'POST' as const,
      path: '/api/quiz/submit',
      input: z.object({
        answer: z.string(),
      }),
      responses: {
        200: z.object({
          score: z.number(),
          correctAnswer: z.string(),
          weakArea: z.string(),
        }),
      },
    },
  },
  results: {
     list: {
        method: 'GET' as const,
        path: '/api/results',
        responses: {
            200: z.array(z.custom<typeof results.$inferSelect>())
        }
     }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
