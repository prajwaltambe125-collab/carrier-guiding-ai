import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { AssessmentResult } from "../types";
import { Sparkles, ArrowRight, Target, Brain, Heart, Zap } from "lucide-react";

interface ResultsPageProps {
  userId: number;
  onSelectCareer: (id: number) => void;
}

export default function ResultsPage({ userId, onSelectCareer }: ResultsPageProps) {
  const [results, setResults] = useState<AssessmentResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const res = await fetch(`/api/user/${userId}/dashboard`);
        if (!res.ok) throw new Error(`Failed to fetch results: ${res.status}`);
        
        const contentType = res.headers.get("content-type");
        if (!contentType?.includes("application/json")) {
          throw new Error("Server returned non-JSON response for results.");
        }
        
        const data = await res.json();
        if (data.lastAssessment) {
          setResults(data.lastAssessment.top_matches);
        }
      } catch (err) {
        console.error("ResultsPage Fetch Error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, [userId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <div className="text-center mb-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-50 text-purple-600 font-bold text-sm mb-4"
        >
          <Sparkles className="w-4 h-4" />
          AI MATCHING COMPLETE
        </motion.div>
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">Your Career Matches</h1>
        <p className="text-xl text-slate-500 max-w-2xl mx-auto">
          Based on your interests, skills, and personality, these are the paths where you're most likely to thrive.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {results.map((match, idx) => (
          <motion.div
            key={match.careerId}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="group relative bg-white rounded-[2rem] p-8 border border-slate-100 shadow-sm hover:shadow-xl transition-all cursor-pointer"
            onClick={() => onSelectCareer(match.careerId)}
          >
            <div className="absolute top-6 right-6">
              <div className="w-16 h-16 rounded-full border-4 border-slate-50 flex items-center justify-center relative">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="32"
                    cy="32"
                    r="28"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="transparent"
                    className="text-slate-100"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r="28"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="transparent"
                    strokeDasharray={175.9}
                    strokeDashoffset={175.9 * (1 - match.score / 100)}
                    className="text-purple-600"
                  />
                </svg>
                <span className="absolute text-sm font-bold text-slate-900">{match.score}%</span>
              </div>
            </div>

            <h3 className="text-2xl font-bold text-slate-900 mb-2 pr-16">{match.careerName}</h3>
            <p className="text-slate-500 mb-8">Excellent match for your logical thinking and creative skills.</p>

            <div className="space-y-4 mb-8">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500 flex items-center gap-2"><Heart className="w-4 h-4 text-pink-500" /> Interest</span>
                <span className="font-bold text-slate-900">{match.matchDetails.interest}%</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500 flex items-center gap-2"><Brain className="w-4 h-4 text-blue-500" /> Skill Fit</span>
                <span className="font-bold text-slate-900">{match.matchDetails.skill}%</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500 flex items-center gap-2"><Target className="w-4 h-4 text-teal-500" /> Personality</span>
                <span className="font-bold text-slate-900">{match.matchDetails.personality}%</span>
              </div>
            </div>

            <button className="w-full py-4 bg-slate-50 group-hover:bg-purple-600 group-hover:text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2">
              Explore Path
              <ArrowRight className="w-5 h-5" />
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
