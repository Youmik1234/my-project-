import { useLocation } from "wouter";
import { Layout } from "@/components/ui/Layout";
import { motion } from "framer-motion";
import { CheckCircle2, XCircle, Trophy, ArrowRight, RotateCcw } from "lucide-react";

type QuizResult = {
  score: number;
  correctAnswer: string;
  weakArea: string;
};

export default function Result() {
  const [, setLocation] = useLocation();
  const storedResult = sessionStorage.getItem("quizResult");
  const result = storedResult ? JSON.parse(storedResult) as QuizResult : null;

  if (!result) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <p className="text-muted-foreground">No result found.</p>
          <button onClick={() => setLocation("/dashboard")} className="text-primary font-bold">Go back</button>
        </div>
      </Layout>
    );
  }

  const isPerfect = result.score === 10;

  return (
    <Layout>
      <div className="max-w-2xl mx-auto w-full text-center py-12">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="mb-8"
        >
          {isPerfect ? (
            <div className="inline-flex p-6 rounded-full bg-emerald-100 text-emerald-600 mb-4">
              <CheckCircle2 className="w-16 h-16" />
            </div>
          ) : (
            <div className="inline-flex p-6 rounded-full bg-rose-100 text-rose-600 mb-4">
              <XCircle className="w-16 h-16" />
            </div>
          )}
          <h1 className="text-4xl font-black mb-2">
            {isPerfect ? "Excellent Work!" : "Room for Growth"}
          </h1>
          <p className="text-xl text-muted-foreground">
            You scored {result.score}/10 points
          </p>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-3xl p-8 shadow-xl border border-border space-y-8"
        >
          {!isPerfect && (
            <div className="text-left space-y-4">
              <div className="p-4 rounded-2xl bg-muted/50 border border-border">
                <div className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-1">Correct Answer</div>
                <div className="text-lg font-medium">{result.correctAnswer}</div>
              </div>
              
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-100">
                <div className="text-sm font-bold text-amber-600 uppercase tracking-wider mb-1">Feedback</div>
                <div className="text-lg font-medium text-amber-900">{result.weakArea}</div>
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={() => setLocation("/dashboard")}
              className="flex-1 px-8 py-4 rounded-xl font-bold bg-primary text-white shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
            >
              Back to Dashboard <ArrowRight className="w-5 h-5" />
            </button>
            <button
              onClick={() => setLocation("/dashboard")}
              className="px-8 py-4 rounded-xl font-bold bg-muted hover:bg-muted/80 transition-all flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-5 h-5" /> Retake Quiz
            </button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-12 flex items-center justify-center gap-3 text-muted-foreground"
        >
          <Trophy className="w-5 h-5" />
          <span className="font-semibold">Your progress is being synced...</span>
        </motion.div>
      </div>
    </Layout>
  );
}
