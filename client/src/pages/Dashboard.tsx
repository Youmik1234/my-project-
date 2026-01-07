import { useLocation } from "wouter";
import { useStartQuiz } from "@/hooks/use-study";
import { Layout } from "@/components/ui/Layout";
import { motion } from "framer-motion";
import { Database, Monitor, Network, BrainCircuit, ChevronRight, GraduationCap } from "lucide-react";

const subjects = [
  {
    id: "DBMS",
    name: "Database Management",
    icon: Database,
    color: "from-blue-500 to-indigo-500",
    shadow: "shadow-blue-500/20",
    description: "SQL, Normalization, Transactions"
  },
  {
    id: "OS",
    name: "Operating Systems",
    icon: Monitor,
    color: "from-emerald-500 to-teal-500",
    shadow: "shadow-emerald-500/20",
    description: "Processes, Threads, Scheduling"
  },
  {
    id: "CN",
    name: "Computer Networks",
    icon: Network,
    color: "from-orange-500 to-amber-500",
    shadow: "shadow-orange-500/20",
    description: "OSI Model, TCP/IP, Protocols"
  },
  {
    id: "ML",
    name: "Machine Learning",
    icon: BrainCircuit,
    color: "from-purple-500 to-pink-500",
    shadow: "shadow-purple-500/20",
    description: "Algorithms, Neural Networks, AI"
  }
];

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const startQuizMutation = useStartQuiz();

  const handleSubjectSelect = (subject: string) => {
    startQuizMutation.mutate(subject, {
      onSuccess: (data) => {
        // Critical: Store session data for the Quiz page
        sessionStorage.setItem("currentQuiz", JSON.stringify(data));
        setLocation("/quiz");
      }
    });
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div className="text-center space-y-4">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-semibold"
          >
            <GraduationCap className="w-4 h-4" />
            Ready to learn?
          </motion.div>
          <h1 className="text-4xl md:text-5xl font-bold text-foreground">Select a Subject</h1>
          <p className="text-muted-foreground max-w-lg mx-auto text-lg">
            Choose a topic below to start a personalized quiz session tailored to your learning needs.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
          {subjects.map((sub, index) => (
            <motion.button
              key={sub.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => handleSubjectSelect(sub.id)}
              disabled={startQuizMutation.isPending}
              className={`
                group relative overflow-hidden rounded-3xl p-6 text-left
                bg-white border border-border/50
                hover:border-transparent hover:ring-2 hover:ring-primary/20
                transition-all duration-300 ease-out
                shadow-xl shadow-black/5 hover:shadow-2xl hover:-translate-y-1
                ${sub.shadow}
              `}
            >
              <div className={`absolute top-0 right-0 p-32 bg-gradient-to-br ${sub.color} opacity-[0.03] rounded-bl-full group-hover:scale-150 transition-transform duration-700`} />
              
              <div className="relative z-10 flex items-start justify-between">
                <div>
                  <div className={`
                    w-14 h-14 rounded-2xl mb-4 flex items-center justify-center
                    bg-gradient-to-br ${sub.color} text-white shadow-lg
                    group-hover:scale-110 transition-transform duration-300
                  `}>
                    <sub.icon className="w-7 h-7" />
                  </div>
                  
                  <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors">
                    {sub.name}
                  </h3>
                  <p className="text-muted-foreground mt-2 font-medium">
                    {sub.description}
                  </p>
                </div>

                <div className="w-10 h-10 rounded-full bg-muted/50 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                  <ChevronRight className="w-5 h-5" />
                </div>
              </div>
            </motion.button>
          ))}
        </div>

        {startQuizMutation.isPending && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center"
          >
            <div className="flex flex-col items-center gap-4">
              <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
              <p className="text-lg font-semibold text-primary">Generating your quiz...</p>
            </div>
          </motion.div>
        )}
      </div>
    </Layout>
  );
}
