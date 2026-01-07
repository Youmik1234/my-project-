import { useQuery, useMutation } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { z } from "zod";

// ============================================
// HOOKS FOR STUDY API
// ============================================

// POST /api/login
export function useLogin() {
  return useMutation({
    mutationFn: async (username: string) => {
      const res = await fetch(api.session.login.path, {
        method: api.session.login.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username }),
      });
      if (!res.ok) throw new Error("Failed to login");
      const data = await res.json();
      return api.session.login.responses[200].parse(data);
    },
  });
}

// POST /api/quiz/start
export function useStartQuiz() {
  return useMutation({
    mutationFn: async (subject: string) => {
      const res = await fetch(api.quiz.start.path, {
        method: api.quiz.start.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject }),
      });
      if (!res.ok) throw new Error("Failed to start quiz");
      const data = await res.json();
      return api.quiz.start.responses[200].parse(data);
    },
  });
}

// POST /api/quiz/submit
export function useSubmitQuiz() {
  return useMutation({
    mutationFn: async ({ quizId, answers }: { quizId: number; answers: string[] }) => {
      const res = await fetch(api.quiz.submit.path, {
        method: api.quiz.submit.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quizId, answers }),
      });
      if (!res.ok) throw new Error("Failed to submit answers");
      const data = await res.json();
      return api.quiz.submit.responses[200].parse(data);
    },
  });
}

// GET /api/results
export function useResults() {
  return useQuery({
    queryKey: [api.results.list.path],
    queryFn: async () => {
      const res = await fetch(api.results.list.path);
      if (!res.ok) throw new Error("Failed to fetch results");
      const data = await res.json();
      return api.results.list.responses[200].parse(data);
    },
  });
}
