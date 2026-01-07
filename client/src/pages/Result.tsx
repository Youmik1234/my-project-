import { useLocation } from "wouter";
import { Layout } from "@/components/ui/Layout";
import { motion } from "framer-motion";
import { CheckCircle2, XCircle, RotateCcw, AlertTriangle, Trophy } from "lucide-react";
import { useEffect, useState } from "react";

// Matches API response
type SubmitResponse = {
  score: number;
  correctAnswer: string;
  weakArea: string;
};

export default function Result() {
  const [, setLocation] = useLocation();
  const [result, setResult] = useState<SubmitResponse | null>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem("quizResult");
    if (stored) {
      setResult(JSON.parse(stored));
    } else {
      setLocation("/dashboard");
    }
  }, [setLocation]);

  if (!result) return null;

  const isSuccess = result.score > 5;

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-8">
        
        {/* Score Card */}
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white rounded-3xl p-8 shadow-2xl shadow-black/5 text-center relative overflow-hidden"
        >
          {/* Background Gradient */}
          <div className={`absolute inset-0 opacity-10 ${isSuccess ? 'bg-green-500' : 'bg-red-500'}`} />

          <div className="relative z-10 flex flex-col items-center">
            <div className={`
              w-24 h-24 rounded-full flex items-center justify-center mb-6 shadow-xl
              ${isSuccess ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}
            `}>
              {isSuccess ? <Trophy className="w-12 h-12" /> : <XCircle className="w-12 h-12" />}
            </div>

            <h1 className="text-6xl font-extrabold mb-2 tracking-tight">
              {result.score}/10
            </h1>
            <p className="text-lg text-muted-foreground font-medium uppercase tracking-wide">
              Your Score
            </p>
          </div>
        </motion.div>

        {/* Details Grid */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Correct Answer */}
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl p-6 shadow-lg border border-border/50"
          >
            <div className="flex items-center gap-3 mb-4 text-green-600">
              <CheckCircle2 className="w-6 h-6" />
              <h3 className="font-bold text-lg">Correct Answer</h3>
            </div>
            <p className="text-foreground/80 leading-relaxed">
              {result.correctAnswer}
            </p>
          </motion.div>

          {/* Weak Area */}
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl p-6 shadow-lg border border-border/50"
          >
            <div className="flex items-center gap-3 mb-4 text-orange-500">
              <AlertTriangle className="w-6 h-6" />
              <h3 className="font-bold text-lg">Focus Area</h3>
            </div>
            <p className="text-foreground/80 leading-relaxed">
              {result.weakArea}
            </p>
          </motion.div>
        </div>

        {/* Action Button */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex justify-center pt-4"
        >
          <button
            onClick={() => setLocation("/dashboard")}
            className="
              px-8 py-4 rounded-xl font-bold text-white text-lg
              bg-primary shadow-lg shadow-primary/25
              hover:bg-primary/90 hover:shadow-xl hover:-translate-y-0.5
              active:translate-y-0
              transition-all duration-200
              flex items-center gap-3
            "
          >
            <RotateCcw className="w-5 h-5" /> Try Another Topic
          </button>
        </motion.div>
      </div>
    </Layout>
  );
}
