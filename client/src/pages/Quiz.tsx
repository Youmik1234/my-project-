import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useSubmitQuiz } from "@/hooks/use-study";
import { Layout } from "@/components/ui/Layout";
import { motion, AnimatePresence } from "framer-motion";
import { Send, HelpCircle, Loader2, ChevronRight, ChevronLeft } from "lucide-react";

type StartQuizResponse = {
  quizId: number;
  questions: string[];
  subject: string;
};

export default function Quiz() {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [, setLocation] = useLocation();
  const submitMutation = useSubmitQuiz();
  
  const storedData = sessionStorage.getItem("currentQuiz");
  const quizData = storedData ? JSON.parse(storedData) as StartQuizResponse : null;

  useEffect(() => {
    if (!quizData) {
      setLocation("/dashboard");
    } else {
      setAnswers(new Array(quizData.questions.length).fill(""));
    }
  }, [quizData, setLocation]);

  if (!quizData) return null;

  const handleNext = () => {
    if (currentQuestionIndex < quizData.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    submitMutation.mutate({
      quizId: quizData.quizId,
      answers
    }, {
      onSuccess: (data) => {
        sessionStorage.setItem("quizResult", JSON.stringify(data));
        setLocation("/result");
      }
    });
  };

  const updateAnswer = (val: string) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestionIndex] = val;
    setAnswers(newAnswers);
  };

  const progress = ((currentQuestionIndex + 1) / quizData.questions.length) * 100;

  return (
    <Layout>
      <div className="max-w-3xl mx-auto w-full space-y-6">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold tracking-wider text-muted-foreground uppercase">
            {quizData.subject} Mastery
          </span>
          <span className="text-sm font-bold text-primary">
            Question {currentQuestionIndex + 1} of {quizData.questions.length}
          </span>
        </div>

        <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            className="h-full bg-primary"
          />
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestionIndex}
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -20, opacity: 0 }}
            className="bg-white rounded-3xl p-8 md:p-10 shadow-2xl shadow-primary/5 border border-border relative overflow-hidden"
          >
            <div className="relative z-10 space-y-8">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-primary/10 text-primary text-xs font-bold uppercase tracking-wide">
                  <HelpCircle className="w-3.5 h-3.5" /> Challenge
                </div>
                <h2 className="text-2xl md:text-3xl font-bold text-foreground leading-tight">
                  {quizData.questions[currentQuestionIndex]}
                </h2>
              </div>

              <div className="space-y-2">
                <textarea
                  value={answers[currentQuestionIndex]}
                  onChange={(e) => updateAnswer(e.target.value)}
                  placeholder="Explain your answer clearly..."
                  className="w-full min-h-[200px] p-6 rounded-2xl bg-muted/30 border-2 border-transparent focus:bg-white focus:border-primary/20 transition-all outline-none resize-none text-lg"
                  autoFocus
                />
              </div>

              <div className="flex items-center justify-between pt-4">
                <button
                  onClick={handlePrev}
                  disabled={currentQuestionIndex === 0}
                  className="p-4 rounded-xl font-bold bg-muted hover:bg-muted/80 disabled:opacity-0 transition-all flex items-center gap-2"
                >
                  <ChevronLeft className="w-5 h-5" /> Previous
                </button>

                {currentQuestionIndex === quizData.questions.length - 1 ? (
                  <button
                    onClick={handleSubmit}
                    disabled={submitMutation.isPending}
                    className="px-8 py-4 rounded-xl font-bold text-white bg-primary shadow-lg shadow-primary/25 hover:shadow-xl transition-all flex items-center gap-3"
                  >
                    {submitMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                    Finish Exam
                  </button>
                ) : (
                  <button
                    onClick={handleNext}
                    className="px-8 py-4 rounded-xl font-bold text-white bg-primary shadow-lg shadow-primary/25 hover:shadow-xl transition-all flex items-center gap-3"
                  >
                    Next Question <ChevronRight className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </Layout>
  );
}
