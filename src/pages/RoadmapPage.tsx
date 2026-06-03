import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { RoadmapStep, Career, UserProfile } from "../types";
import { 
  CheckCircle2, 
  Circle, 
  Clock, 
  ExternalLink, 
  Map as MapIcon, 
  Sparkles,
  ChevronRight,
  ArrowLeft,
  Loader2
} from "lucide-react";
import { useToast } from "../components/Toast";

interface RoadmapPageProps {
  userId: number;
  careerId: number | null;
}

export default function RoadmapPage({ userId, careerId }: RoadmapPageProps) {
  const [roadmap, setRoadmap] = useState<RoadmapStep[]>([]);
  const [career, setCareer] = useState<Career | null>(null);
  const [loading, setLoading] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const { showToast } = useToast();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const uRes = await fetch(`/api/user/${userId}`);
        if (!uRes.ok) throw new Error(`Failed to fetch user profile: ${uRes.status}`);
        
        const contentTypeU = uRes.headers.get("content-type");
        if (!contentTypeU?.includes("application/json")) {
          throw new Error("Server returned non-JSON response for user profile.");
        }
        setUserProfile(await uRes.json());

        if (careerId) {
          const cRes = await fetch(`/api/careers/${careerId}`);
          if (!cRes.ok) throw new Error(`Failed to fetch career: ${cRes.status}`);
          
          const contentTypeC = cRes.headers.get("content-type");
          if (!contentTypeC?.includes("application/json")) {
            throw new Error("Server returned non-JSON response for career details.");
          }
          setCareer(await cRes.json());
        }
      } catch (err) {
        console.error("RoadmapPage Fetch Error:", err);
      }
    };
    fetchData();
  }, [userId, careerId]);

  const handleGenerate = async () => {
    if (!career || !userProfile) return;
    setLoading(true);
    try {
      const res = await fetch("/api/generate-roadmap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, careerName: career.name })
      });

      if (!res.ok) {
        throw new Error(`API error: ${res.status}`);
      }

      const data = await res.json();
      const steps = data.roadmap;
      setRoadmap(steps);
      showToast("Career roadmap generated successfully!", "success");
      
      // Achievement
      const achRes = await fetch("/api/achievements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: userId, type: "Future Planner" })
      });
      
      if (!achRes.ok) {
        console.warn("Failed to save achievement:", achRes.status);
      }
    } catch (err) {
      console.error("Roadmap Generation Error:", err);
      showToast("Failed to generate roadmap. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  if (!careerId) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <MapIcon className="text-slate-400 w-10 h-10" />
        </div>
        <h2 className="text-3xl font-bold text-slate-900 mb-4">No Career Selected</h2>
        <p className="text-slate-500 mb-8">Please select a career from your results or the database to generate a personalized roadmap.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="flex items-center justify-between mb-12">
        <div>
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Career Roadmap</h1>
          <p className="text-slate-500">Your personalized step-by-step guide to becoming a <span className="text-purple-600 font-bold">{career?.name}</span>.</p>
        </div>
        {!roadmap.length && !loading && (
          <button
            onClick={handleGenerate}
            className="px-8 py-4 bg-purple-600 text-white rounded-full font-bold flex items-center gap-2 hover:bg-purple-500 transition-all shadow-lg shadow-purple-200"
          >
            <Sparkles className="w-5 h-5" />
            Generate Roadmap
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-12 h-12 text-purple-600 animate-spin mb-4" />
          <h3 className="text-xl font-bold text-slate-900">Crafting your future...</h3>
          <p className="text-slate-500">Our AI is mapping out the best path based on your profile.</p>
        </div>
      ) : roadmap.length > 0 ? (
        <div className="relative space-y-12">
          {/* Timeline Line */}
          <div className="absolute left-8 top-0 bottom-0 w-1 bg-slate-100 rounded-full -z-10" />

          {roadmap.map((step, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="flex gap-8"
            >
              <div className="relative">
                <div className="w-16 h-16 rounded-2xl bg-white border-4 border-slate-50 shadow-sm flex items-center justify-center z-10">
                  <span className="text-xl font-bold text-purple-600">{idx + 1}</span>
                </div>
                {idx < roadmap.length - 1 && (
                  <div className="absolute top-16 left-1/2 -translate-x-1/2 w-1 h-12 bg-gradient-to-b from-slate-100 to-transparent" />
                )}
              </div>

              <div className="flex-1 bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-2xl font-bold text-slate-900">{step.title}</h3>
                  <div className="flex items-center gap-2 text-sm font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                    <Clock className="w-4 h-4" />
                    {step.duration}
                  </div>
                </div>
                <p className="text-slate-600 mb-6 leading-relaxed">{step.description}</p>
                <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                  <div className="text-sm text-slate-400">
                    <span className="font-bold text-slate-500">Resources:</span> {step.resources}
                  </div>
                  <a 
                    href={`https://www.google.com/search?q=${encodeURIComponent(step.title + " " + career?.name)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-purple-600 font-bold text-sm hover:underline"
                  >
                    Learn More
                    <ChevronRight className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </motion.div>
          ))}

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: roadmap.length * 0.1 }}
            className="flex justify-center pt-12"
          >
            <div className="bg-green-50 text-green-700 px-8 py-4 rounded-2xl border border-green-100 flex items-center gap-3 font-bold">
              <CheckCircle2 className="w-6 h-6" />
              Goal Reached: {career?.name}
            </div>
          </motion.div>
        </div>
      ) : (
        <div className="bg-white p-12 rounded-[2.5rem] border border-slate-100 text-center">
          <Sparkles className="w-12 h-12 text-purple-200 mx-auto mb-6" />
          <h3 className="text-2xl font-bold text-slate-900 mb-4">Ready to start?</h3>
          <p className="text-slate-500 mb-8">Click the button above to generate a personalized timeline for your career goals.</p>
        </div>
      )}
    </div>
  );
}
