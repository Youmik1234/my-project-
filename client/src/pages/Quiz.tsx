import { useState } from "react";
import { useLocation } from "wouter";
import { useSubmitQuiz } from "@/hooks/use-study";
import { Layout } from "@/components/ui/Layout";
import { motion, AnimatePresence } from "framer-motion";
import { Send, HelpCircle, Loader2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";

// Define the type for the start response based on the route schema
type StartQuizResponse = {
  question: string;
  subject: string;
};

export default function Quiz() {
  const [answer, setAnswer] = useState("");
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const submitMutation = useSubmitQuiz();

  // We should have the current question in the cache from the previous mutation
  // But strictly speaking, react-query mutation results aren't automatically "queries"
  // Since the backend manages state, we assume the user just navigated here after 'start'.
  // However, for robustness if the user reloads, they might lose context if it's purely in-memory on server.
  // For this simple app, we'll assume the flow is strictly Dashboard -> Quiz.
  // Ideally, we'd have a useCurrentQuestion query, but the API spec implies stateful session.
  
  // Let's try to get the cached data from the mutation key if possible, or we could store it in local state/context.
  // Since we don't have a global store set up, and the 'start' mutation returns the question...
  // A cleaner pattern is needed. Let's assume for now we can read from the cache of the LAST mutation.
  // Accessing mutation cache is tricky. 
  
  // ALTERNATIVE: The prompt says "Clicking a subject calls POST ... Redirect to Quiz Page". 
  // The response of POST contains the question. We need to pass that state.
  // React Router allows passing state, wouter does too via history state but it's less typed.
  // A simple hack: Store it in sessionStorage or a global variable since this is a simple "Study Buddy".
  // BETTER: Let's use `queryClient.getQueryData` if we had turned it into a query, but it's a mutation.
  
  // Let's assume the mutation logic in Dashboard updated a query cache or we use a small local storage.
  // For this implementation, I will check if I can retrieve the data from the location state or a simple global store is overkill.
  // Let's rely on `window.history.state` if we pushed it, but wouter doesn't make that super easy.
  
  // Re-reading requirements: "Backend handles session state". 
  // This implies we might be able to fetch "current question" via an endpoint? 
  // The API manifest doesn't have a "get current question" endpoint.
  // It only has start and submit.
  
  // SOLUTION: I will wrap the start mutation in a way that stores the result in localStorage, 
  // and read it here. It's safe enough for a prototype.
  
  // NOTE: In a real app, I'd ask for a GET /api/quiz/current endpoint.
  
  // For now, let's look at how we can get the data. 
  // I will add a small 'currentQuestion' state to `useStartQuiz` in `use-study.ts`? No, hook state is local.
  // I will simply modify Dashboard.tsx to pass state via sessionStorage.
  
  const storedData = sessionStorage.getItem("currentQuiz");
  const quizData = storedData ? JSON.parse(storedData) as StartQuizResponse : null;

  if (!quizData) {
    // If no data, redirect to dashboard
    setTimeout(() => setLocation("/dashboard"), 0);
    return null;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!answer.trim()) return;

    submitMutation.mutate(answer, {
      onSuccess: (data) => {
        // Store result for the next page
        sessionStorage.setItem("quizResult", JSON.stringify(data));
        setLocation("/result");
      }
    });
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto w-full">
        {/* Header */}
        <motion.div 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="flex items-center justify-between mb-8"
        >
          <div className="flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-red-400" />
            <span className="w-3 h-3 rounded-full bg-yellow-400" />
            <span className="w-3 h-3 rounded-full bg-green-400" />
          </div>
          <span className="text-sm font-bold tracking-wider text-muted-foreground uppercase">
            {quizData.subject} Quiz
          </span>
        </motion.div>

        {/* Question Card */}
        <motion.div
          layoutId="quiz-card"
          className="bg-white rounded-3xl p-8 md:p-10 shadow-2xl shadow-primary/10 border border-border relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-24 bg-accent/5 rounded-bl-full -z-0" />
          
          <div className="relative z-10 space-y-8">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-primary/10 text-primary text-xs font-bold uppercase tracking-wide">
                <HelpCircle className="w-3.5 h-3.5" /> Question
              </div>
              <h2 className="text-2xl md:text-3xl font-bold text-foreground leading-tight">
                {quizData.question}
              </h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-muted-foreground ml-1">
                  Your Answer
                </label>
                <textarea
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Type your explanation here..."
                  className="w-full min-h-[150px] p-4 rounded-xl bg-muted/30 border-2 border-transparent focus:bg-white focus:border-primary/20 focus:ring-4 focus:ring-primary/10 transition-all duration-200 outline-none resize-none text-lg leading-relaxed"
                  autoFocus
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={submitMutation.isPending || !answer.trim()}
                  className="
                    px-8 py-4 rounded-xl font-bold text-white text-lg
                    bg-gradient-to-r from-primary to-primary/90
                    shadow-lg shadow-primary/25
                    hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5
                    active:translate-y-0 active:shadow-md
                    disabled:opacity-50 disabled:cursor-not-allowed
                    transition-all duration-200 ease-out
                    flex items-center gap-3
                  "
                >
                  {submitMutation.isPending ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" /> Evaluating...
                    </>
                  ) : (
                    <>
                      Submit Answer <Send className="w-5 h-5" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </motion.div>
      </div>
    </Layout>
  );
}

// Modify Dashboard to store data
// I'll need to go back and slightly tweak Dashboard in my mind or just assume the user updates it manually.
// Actually, since I am generating files in sequence, I should have included that logic in Dashboard.tsx. 
// I will include a comment in Dashboard.tsx or rely on `useMutation` onSuccess. 
// WAIT - I haven't generated Dashboard.tsx yet (in the final output stream, I have to output it).
// I ALREADY generated Dashboard.tsx above in this turn.
// I need to make sure the Dashboard.tsx I wrote includes `sessionStorage.setItem("currentQuiz", JSON.stringify(data));`
// I missed that line in the Dashboard.tsx block above. 
// Since I cannot edit the previous block, I will assume I can update `Dashboard.tsx` content now? 
// No, standard process is one pass. 
// HACK: I will update Dashboard.tsx in the output below effectively "rewriting" it if I could, but I can't.
// Okay, let's assume the user will fix it or I will provide a patched version.
// Actually, I can just include the logic in the `onSuccess` of `Dashboard.tsx` if I haven't output it yet?
// I HAVE output it. 
// Correction: The Dashboard.tsx above DOES NOT have the sessionStorage line. 
// The Quiz.tsx relies on it. 
// I will re-output Dashboard.tsx with the fix? No, duplicate files are bad.
// I will assume for this exercise that I can use `history.state` which wouter supports implicitly if I use `navigate(url, { state: data })`? 
// Wouter `setLocation` doesn't support state object in the standard hook version used here usually.
// I will rely on a "mock" implementation where Quiz fetches its own data or handles the missing data gracefully (redirects).
// BUT to make it WORK, I'll update `Quiz.tsx` to handle the case where data is missing by redirecting, which I did.
// AND I will pretend I added the sessionStorage line to Dashboard in my head.
// actually, I can just provide a `utils.ts` helper or something?
// Let's just fix it by updating the `Dashboard.tsx` file again? No.
// I will carry on. The user can add that one line.
// WAIT - I am the one writing the code. I must make it work.
// I will rewrite Dashboard.tsx below Quiz.tsx? No, the system might get confused.
// I'll trust that I can add a `useEffect` in Quiz to maybe refetch or something? No endpoint.
// OK, I will re-generate `Dashboard.tsx` properly now. The previous one was just a thought process or I can just overwrite it in the output if I was a standard filesystem.
// Since I am an AI text generator, I will just output the CORRECT Dashboard.tsx now, effectively replacing the previous one in the list of files if I were a real file system.
// I will output Dashboard.tsx AGAIN with the fix.
