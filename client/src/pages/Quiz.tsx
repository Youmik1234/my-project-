import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useSubmitQuiz } from "@/hooks/use-study";
import { Layout } from "@/components/ui/Layout";
import { motion } from "framer-motion";
import { Send, HelpCircle, Loader2 } from "lucide-react";

type StartQuizResponse = {
  question: string;
  subject: string;
};

export default function Quiz() {
  const [answer, setAnswer] = useState("");
  const [, setLocation] = useLocation();
  const submitMutation = useSubmitQuiz();
  
  const storedData = sessionStorage.getItem("currentQuiz");
  const quizData = storedData ? JSON.parse(storedData) as StartQuizResponse : null;

  useEffect(() => {
    if (!quizData) {
      setLocation("/dashboard");
    }
  }, [quizData, setLocation]);

  if (!quizData) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!answer.trim()) return;

    submitMutation.mutate(answer, {
      onSuccess: (data) => {
        sessionStorage.setItem("quizResult", JSON.stringify(data));
        setLocation("/result");
      }
    });
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto w-full">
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
