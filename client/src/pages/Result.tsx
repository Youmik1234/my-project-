import { useLocation } from "wouter";
import { Layout } from "@/components/ui/Layout";
import { motion } from "framer-motion";
import { CheckCircle2, XCircle, RotateCcw, AlertTriangle, Trophy, FileText } from "lucide-react";
import { useEffect, useState } from "react";

type SubmitResponse = {
  score: number;
  feedback: string;
  weakTopics: string[];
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

  const isSuccess = result.score >= 25;

  const qResults = result.feedback.match(/Q\d:\s*\d+\/10/gi) || [];

  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-8 pb-12">
        
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white rounded-3xl p-10 shadow-2xl shadow-black/5 text-center relative overflow-hidden"
        >
          <div className={`absolute inset-0 opacity-5 ${isSuccess ? 'bg-emerald-500' : 'bg-rose-500'}`} />

          <div className="relative z-10 flex flex-col items-center">
            <div className={`
              w-24 h-24 rounded-full flex items-center justify-center mb-6 shadow-xl
              ${isSuccess ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}
            `}>
              {isSuccess ? <Trophy className="w-12 h-12" /> : <AlertTriangle className="w-12 h-12" />}
            </div>

            <h1 className="text-7xl font-black mb-2 tracking-tighter">
              {result.score}<span className="text-3xl text-muted-foreground font-bold">/50</span>
            </h1>
            <p className="text-xl font-bold uppercase tracking-widest text-muted-foreground">
              Exam Results
            </p>
          </div>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-2">
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-3xl p-8 shadow-lg border border-border flex flex-col h-full"
          >
            <div className="flex items-center gap-3 mb-6 text-primary">
              <FileText className="w-6 h-6" />
              <h3 className="font-bold text-xl">Examiner's Feedback</h3>
            </div>
            
            <div className="space-y-4 flex-1">
              <div className="grid grid-cols-5 gap-2 mb-6">
                {new Array(5).fill(0).map((_, i) => {
                  const match = qResults.find(r => r.startsWith(`Q${i+1}:`));
                  const score = match ? parseInt(match.split(':')[1]) : 0;
                  return (
                    <div key={i} className="flex flex-col items-center p-3 rounded-xl bg-muted/50 border border-border">
                      <span className="text-xs font-bold text-muted-foreground">Q{i+1}</span>
                      <span className={`text-lg font-black ${score > 5 ? 'text-emerald-600' : 'text-rose-600'}`}>{score}</span>
                    </div>
                  );
                })}
              </div>

              <div className="whitespace-pre-wrap text-foreground/80 leading-relaxed font-mono text-sm bg-muted/30 p-6 rounded-2xl">
                {result.feedback}
              </div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-3xl p-8 shadow-lg border border-border"
          >
            <div className="flex items-center gap-3 mb-6 text-rose-500">
              <AlertTriangle className="w-6 h-6" />
              <h3 className="font-bold text-xl">Weak Topics</h3>
            </div>
            <div className="flex flex-wrap gap-3">
              {result.weakTopics && result.weakTopics.length > 0 ? result.weakTopics.map((topic, i) => (
                <span key={i} className="px-4 py-2 bg-rose-50 text-rose-700 rounded-full font-bold text-sm border border-rose-100">
                  {topic}
                </span>
              )) : (
                <span className="text-emerald-600 font-bold">No weak topics found! Excellent!</span>
              )}
            </div>
          </motion.div>
        </div>

        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex justify-center"
        >
          <button
            onClick={() => setLocation("/dashboard")}
            className="
              px-10 py-5 rounded-2xl font-black text-white text-xl
              bg-primary shadow-xl shadow-primary/25
              hover:shadow-2xl hover:-translate-y-1 active:translate-y-0
              transition-all duration-300 flex items-center gap-3
            "
          >
            <RotateCcw className="w-6 h-6" /> Retake Another Subject
          </button>
        </motion.div>
      </div>
    </Layout>
  );
}
