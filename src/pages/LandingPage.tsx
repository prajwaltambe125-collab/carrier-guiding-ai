import React from "react";
import { motion } from "motion/react";
import { Compass, ArrowRight, BrainCircuit, Rocket, Target, Sparkles } from "lucide-react";

interface LandingPageProps {
  onStart: () => void;
}

export default function LandingPage({ onStart }: LandingPageProps) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-white">
      {/* Background Gradients */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-100 rounded-full blur-[120px] opacity-60" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-100 rounded-full blur-[120px] opacity-60" />
        <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-teal-50 rounded-full blur-[100px] opacity-40" />
      </div>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 pt-20 pb-32">
        <div className="flex flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="w-20 h-20 bg-gradient-to-br from-purple-600 to-blue-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-purple-200 mb-8"
          >
            <Compass className="text-white w-10 h-10" />
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-5xl md:text-7xl font-['Poppins'] font-bold text-slate-900 mb-6 leading-tight"
          >
            Find Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 via-blue-600 to-teal-500">True Calling</span> <br /> with AI Guidance
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-xl text-slate-600 max-w-2xl mb-10 leading-relaxed"
          >
            CareerCompass AI uses advanced intelligence to analyze your personality, skills, and interests to match you with the perfect career path.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-4"
          >
            <button
              onClick={onStart}
              className="px-8 py-4 bg-slate-900 text-white rounded-full font-bold text-lg flex items-center gap-2 hover:bg-slate-800 transition-all shadow-xl hover:shadow-slate-200 group"
            >
              Get Started Free
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button className="px-8 py-4 bg-white text-slate-900 border-2 border-slate-200 rounded-full font-bold text-lg hover:bg-slate-50 transition-all">
              Explore Careers
            </button>
          </motion.div>
        </div>

        {/* Features Grid */}
        <div className="mt-32 grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              icon: BrainCircuit,
              title: "AI Assessment",
              desc: "Deep analysis of your personality and skills using our proprietary matching algorithm.",
              color: "bg-purple-50 text-purple-600"
            },
            {
              icon: Target,
              title: "Precision Matching",
              desc: "Get matched with careers that actually fit your lifestyle and long-term goals.",
              color: "bg-blue-50 text-blue-600"
            },
            {
              icon: Rocket,
              title: "Actionable Roadmaps",
              desc: "Don't just find a career—get a step-by-step plan on how to actually get there.",
              color: "bg-teal-50 text-teal-600"
            }
          ].map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="p-8 bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center mb-6", feature.color)}>
                <feature.icon className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
              <p className="text-slate-600 leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-slate-50 py-24">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { label: "Careers Analyzed", val: "500+" },
              { label: "Students Guided", val: "10k+" },
              { label: "Match Accuracy", val: "94%" },
              { label: "AI Recommendations", val: "50k+" }
            ].map((stat, i) => (
              <div key={i}>
                <div className="text-4xl font-bold text-slate-900 mb-2">{stat.val}</div>
                <div className="text-slate-500 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(" ");
}
