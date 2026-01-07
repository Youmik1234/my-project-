import { useState } from "react";
import { useLocation } from "wouter";
import { useLogin } from "@/hooks/use-study";
import { Layout } from "@/components/ui/Layout";
import { motion } from "framer-motion";
import { BookOpen, Sparkles, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Login() {
  const [username, setUsername] = useState("");
  const [, setLocation] = useLocation();
  const loginMutation = useLogin();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;

    loginMutation.mutate(username, {
      onSuccess: () => {
        toast({
          title: "Welcome back!",
          description: `Let's start learning, ${username}.`,
        });
        setLocation("/dashboard");
      },
      onError: () => {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Something went wrong logging in.",
        });
      },
    });
  };

  return (
    <Layout>
      <div className="flex flex-col md:flex-row items-center gap-12">
        {/* Left Side: Hero */}
        <div className="flex-1 text-center md:text-left space-y-6">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 border border-primary/10 shadow-sm text-primary font-medium text-sm"
          >
            <Sparkles className="w-4 h-4 text-accent" />
            AI Study Buddy
          </motion.div>
          
          <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-foreground leading-[1.1]">
            Master your <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">subjects</span> with AI.
          </h1>
          
          <p className="text-lg text-muted-foreground md:max-w-md leading-relaxed">
            Personalized quizzes and instant feedback to help you ace your exams in DBMS, OS, Networks, and Machine Learning.
          </p>
        </div>

        {/* Right Side: Login Card */}
        <div className="w-full md:w-96">
          <motion.div 
            whileHover={{ y: -5 }}
            className="bg-white rounded-3xl p-8 shadow-2xl shadow-primary/10 border border-white/50 relative overflow-hidden"
          >
            {/* Decorative background element */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-primary/10 to-accent/10 rounded-bl-full -z-0" />

            <div className="relative z-10">
              <div className="mb-8">
                <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mb-4 text-primary">
                  <BookOpen className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-bold text-foreground">Get Started</h2>
                <p className="text-muted-foreground mt-1">Enter your name to begin session</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="username" className="text-sm font-semibold text-foreground/80 ml-1">
                    Your Name
                  </label>
                  <input
                    id="username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g., Alex Johnson"
                    className="w-full px-5 py-3.5 rounded-xl bg-muted/30 border-2 border-transparent focus:bg-white focus:border-primary/20 focus:ring-4 focus:ring-primary/10 transition-all duration-200 outline-none text-foreground placeholder:text-muted-foreground/60 font-medium"
                    autoFocus
                  />
                </div>

                <button
                  type="submit"
                  disabled={loginMutation.isPending || !username.trim()}
                  className="w-full py-4 rounded-xl bg-primary text-white font-bold text-lg shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:bg-primary/90 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 group"
                >
                  {loginMutation.isPending ? (
                    "Signing in..."
                  ) : (
                    <>
                      Start Learning <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </form>
            </div>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
