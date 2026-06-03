import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { QUIZ_QUESTIONS } from "../constants";
import { Sparkles, ChevronRight, CheckCircle2, Trophy } from "lucide-react";
import { useToast } from "../components/Toast";

interface AssessmentPageProps {
  userId: number;
  onComplete: () => void;
}

export default function AssessmentPage({ userId, onComplete }: AssessmentPageProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [isFinished, setIsFinished] = useState(false);
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  const handleAnswer = (category: string) => {
    const newAnswers = [...answers, category];
    setAnswers(newAnswers);

    if (currentQuestion < QUIZ_QUESTIONS.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      submitAssessment(newAnswers);
    }
  };

  const submitAssessment = async (finalAnswers: string[]) => {
    setLoading(true);
    
    // Calculate category counts
    const categoryCounts: Record<string, number> = {};
    finalAnswers.forEach(cat => {
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    });

    // Fetch careers to match
    const careersRes = await fetch("/api/careers");
    if (!careersRes.ok) throw new Error(`Failed to fetch careers: ${careersRes.status}`);
    
    const contentTypeC = careersRes.headers.get("content-type");
    if (!contentTypeC?.includes("application/json")) {
      throw new Error("Server returned non-JSON response for careers.");
    }
    const careers = await careersRes.json();

    // Fetch user profile for better matching
    const userRes = await fetch(`/api/user/${userId}`);
    let userProfile = null;
    if (userRes.ok) {
      const contentTypeU = userRes.headers.get("content-type");
      if (contentTypeU?.includes("application/json")) {
        userProfile = await userRes.json();
      }
    }

    // Simple matching logic
    const topMatches = careers
      .map((career: any) => {
        const categoryScore = categoryCounts[career.category] || 0;
        
        // Interest match (40%)
        const interestScore = (categoryScore / finalAnswers.length) * 100;
        
        // Skill match (30%) - compare user skills with career required skills
        let skillScore = 50; // Default
        if (userProfile?.skills && career.required_skills) {
          const userSkills = userProfile.skills.map((s: string) => s.toLowerCase());
          const careerSkills = career.required_skills.split(",").map((s: string) => s.trim().toLowerCase());
          const matches = careerSkills.filter((s: string) => userSkills.includes(s));
          skillScore = (matches.length / Math.max(careerSkills.length, 1)) * 100;
          // Boost if at least one skill matches
          if (matches.length > 0) skillScore = Math.max(skillScore, 70);
        }

        // Personality match (20%) - compare user interests/hobbies with career traits
        let personalityScore = 60; // Default
        if (userProfile?.interests && career.personality_traits) {
          const userInterests = userProfile.interests.map((i: string) => i.toLowerCase());
          const careerTraits = career.personality_traits.split(",").map((t: string) => t.trim().toLowerCase());
          const matches = careerTraits.filter((t: string) => userInterests.some(ui => ui.includes(t) || t.includes(ui)));
          personalityScore = (matches.length / Math.max(careerTraits.length, 1)) * 100;
          if (matches.length > 0) personalityScore = Math.max(personalityScore, 75);
        }

        // Demand score (10%)
        const demandScore = career.future_demand === "Explosive" ? 100 : career.future_demand === "Very High" ? 90 : 80;

        const totalScore = (interestScore * 0.4) + (skillScore * 0.3) + (personalityScore * 0.2) + (demandScore * 0.1);

        return {
          careerId: career.id,
          careerName: career.name,
          score: Math.round(totalScore),
          matchDetails: {
            interest: Math.round(interestScore),
            skill: Math.round(skillScore),
            personality: Math.round(personalityScore),
            demand: Math.round(demandScore)
          }
        };
      })
      .sort((a: any, b: any) => b.score - a.score)
      .slice(0, 5);

    if (!userId) {
      console.error("No user ID found");
      return;
    }

    try {
      const assessmentRes = await fetch("/api/assessment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: userId,
          results: categoryCounts,
          top_matches: topMatches
        })
      });
      if (!assessmentRes.ok) throw new Error(`Failed to save assessment: ${assessmentRes.status}`);

      // Unlock achievement
      const achRes = await fetch("/api/achievements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: userId, type: "Explorer" })
      });
      
      if (!achRes.ok) {
        console.warn("Failed to save achievement:", achRes.status);
      }

      setIsFinished(true);
    } catch (err) {
      console.error("Assessment Submission Error:", err);
      showToast("Failed to save assessment. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  if (isFinished) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white p-12 rounded-[3rem] shadow-2xl shadow-purple-100 border border-slate-100"
        >
          <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-8">
            <Trophy className="text-green-600 w-12 h-12" />
          </div>
          <h2 className="text-4xl font-bold text-slate-900 mb-4">Assessment Complete!</h2>
          <p className="text-xl text-slate-600 mb-10">
            We've analyzed your responses and found the perfect career matches for you.
          </p>
          <button
            onClick={onComplete}
            className="px-10 py-4 bg-slate-900 text-white rounded-full font-bold text-lg hover:bg-slate-800 transition-all shadow-xl"
          >
            View My Results
          </button>
        </motion.div>
      </div>
    );
  }

  const question = QUIZ_QUESTIONS[currentQuestion];
  const progress = ((currentQuestion + 1) / QUIZ_QUESTIONS.length) * 100;

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="mb-12">
        <div className="flex justify-between items-end mb-4">
          <div>
            <h3 className="text-purple-600 font-bold uppercase tracking-widest text-sm mb-1">Career Assessment</h3>
            <p className="text-slate-400 font-medium">Question {currentQuestion + 1} of {QUIZ_QUESTIONS.length}</p>
          </div>
          <div className="text-right">
            <span className="text-3xl font-bold text-slate-900">{Math.round(progress)}%</span>
          </div>
        </div>
        <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            className="h-full bg-gradient-to-r from-purple-600 via-blue-600 to-teal-500"
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestion}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
          className="bg-white p-8 md:p-16 rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100"
        >
          <h2 className="text-2xl md:text-4xl font-bold text-slate-900 mb-12 leading-tight">
            {question.question}
          </h2>

          <div className="grid grid-cols-1 gap-4">
            {question.options.map((option, idx) => (
              <button
                key={idx}
                onClick={() => handleAnswer(option.category)}
                disabled={loading}
                className="group relative flex items-center justify-between p-6 rounded-2xl border-2 border-slate-100 hover:border-purple-500 hover:bg-purple-50 transition-all text-left"
              >
                <span className="text-xl font-semibold text-slate-700 group-hover:text-purple-700 transition-colors">
                  {option.text}
                </span>
                <div className="w-10 h-10 rounded-full bg-slate-50 group-hover:bg-purple-100 flex items-center justify-center transition-colors">
                  <ChevronRight className="text-slate-400 group-hover:text-purple-600 w-6 h-6" />
                </div>
              </button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      {loading && (
        <div className="fixed inset-0 bg-white/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center">
          <div className="w-20 h-20 relative">
            <div className="absolute inset-0 border-4 border-purple-100 rounded-full" />
            <div className="absolute inset-0 border-4 border-purple-600 rounded-full border-t-transparent animate-spin" />
          </div>
          <h3 className="mt-6 text-2xl font-bold text-slate-900">Analyzing your potential...</h3>
          <p className="text-slate-500 mt-2">Our AI is matching your personality with 500+ careers.</p>
        </div>
      )}
    </div>
  );
}
