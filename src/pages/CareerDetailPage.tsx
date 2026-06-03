import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Career } from "../types";
import { 
  ArrowLeft, 
  Briefcase, 
  GraduationCap, 
  TrendingUp, 
  DollarSign, 
  CheckCircle2, 
  Rocket,
  ChevronRight,
  BookOpen,
  Users,
  Heart
} from "lucide-react";
import { useToast } from "../components/Toast";
import { cn } from "../constants";

interface CareerDetailPageProps {
  userId: number;
  careerId: number;
  onGenerateRoadmap: () => void;
  onBack: () => void;
}

export default function CareerDetailPage({ userId, careerId, onGenerateRoadmap, onBack }: CareerDetailPageProps) {
  const [career, setCareer] = useState<Career | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    const fetchCareer = async () => {
      try {
        const [cRes, fRes] = await Promise.all([
          fetch(`/api/careers/${careerId}`),
          fetch(`/api/user/${userId}/favorites`)
        ]);
        
        if (!cRes.ok) throw new Error(`Failed to fetch career: ${cRes.status}`);
        
        const contentTypeC = cRes.headers.get("content-type");
        if (!contentTypeC?.includes("application/json")) {
          throw new Error("Server returned non-JSON response for career details.");
        }
        
        const data = await cRes.json();
        setCareer(data);

        if (fRes.ok) {
          const contentTypeF = fRes.headers.get("content-type");
          if (contentTypeF?.includes("application/json")) {
            const favorites = await fRes.json();
            setIsFavorite(favorites.some((f: any) => f.id === careerId));
          }
        }
      } catch (err) {
        console.error("CareerDetailPage Fetch Error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCareer();
  }, [careerId, userId]);

  const toggleFavorite = async () => {
    try {
      const method = isFavorite ? "DELETE" : "POST";
      const url = isFavorite 
        ? `/api/user/${userId}/favorites/${careerId}`
        : `/api/user/${userId}/favorites`;
      
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: isFavorite ? undefined : JSON.stringify({ careerId })
      });

      if (res.ok) {
        setIsFavorite(!isFavorite);
        showToast(isFavorite ? "Removed from favorites" : "Added to favorites", "info");
      }
    } catch (err) {
      console.error(err);
      showToast("Failed to update favorites", "error");
    }
  };

  if (loading || !career) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-slate-500 hover:text-purple-600 font-bold mb-8 transition-colors group"
      >
        <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
        Back to Explore
      </button>

      {/* Header */}
      <div className="relative rounded-[3rem] overflow-hidden bg-slate-900 text-white p-8 md:p-16 mb-12">
        <div className="absolute top-0 right-0 w-1/2 h-full opacity-20 pointer-events-none">
          <div className="absolute top-[-20%] right-[-10%] w-[80%] h-[80%] bg-purple-500 rounded-full blur-[120px]" />
          <div className="absolute bottom-[-20%] right-[10%] w-[60%] h-[60%] bg-blue-500 rounded-full blur-[100px]" />
        </div>

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md text-purple-300 font-bold text-sm mb-6">
            <Briefcase className="w-4 h-4" />
            {career.category}
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-6">{career.name}</h1>
          <p className="text-xl text-slate-300 max-w-2xl mb-10 leading-relaxed">
            {career.description}
          </p>

          <div className="flex flex-wrap gap-4">
            <button
              onClick={onGenerateRoadmap}
              className="px-8 py-4 bg-purple-600 text-white rounded-full font-bold flex items-center gap-2 hover:bg-purple-500 transition-all shadow-lg shadow-purple-900/20"
            >
              <Rocket className="w-5 h-5" />
              Generate My Roadmap
            </button>
            <button 
              onClick={toggleFavorite}
              className={cn(
                "px-8 py-4 backdrop-blur-md rounded-full font-bold border transition-all flex items-center gap-2",
                isFavorite 
                  ? "bg-pink-500/20 border-pink-500/50 text-pink-300" 
                  : "bg-white/10 border-white/20 text-white hover:bg-white/20"
              )}
            >
              <Heart className={cn("w-5 h-5", isFavorite && "fill-current")} />
              {isFavorite ? "Favorited" : "Save to Favorites"}
            </button>
          </div>
        </div>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Info */}
        <div className="lg:col-span-2 space-y-8">
          <section className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
            <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <BookOpen className="text-purple-600" />
              Overview & Responsibilities
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                "Analyze user requirements and technical feasibility",
                "Design and implement scalable software solutions",
                "Collaborate with cross-functional teams",
                "Debug and optimize performance",
                "Stay updated with emerging technologies"
              ].map((task, i) => (
                <div key={i} className="flex gap-3">
                  <CheckCircle2 className="text-green-500 w-5 h-5 shrink-0 mt-1" />
                  <span className="text-slate-600">{task}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
            <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <GraduationCap className="text-blue-600" />
              Education & Skills
            </h2>
            <div className="space-y-6">
              <div>
                <h4 className="font-bold text-slate-800 mb-2">Required Education</h4>
                <p className="text-slate-600">{career.education_path}</p>
              </div>
              <div>
                <h4 className="font-bold text-slate-800 mb-3">Core Skills</h4>
                <div className="flex flex-wrap gap-2">
                  {career.required_skills.split(",").map((skill, i) => (
                    <span key={i} className="px-4 py-2 bg-blue-50 text-blue-700 rounded-full text-sm font-semibold">
                      {skill.trim()}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Sidebar Stats */}
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 rounded-3xl text-white shadow-xl">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Industry Insights
            </h3>
            <div className="space-y-6">
              <div>
                <div className="text-blue-200 text-sm mb-1">Average Salary</div>
                <div className="text-3xl font-bold">{career.salary_range}</div>
              </div>
              <div>
                <div className="text-blue-200 text-sm mb-1">Future Demand</div>
                <div className="flex items-center gap-2">
                  <div className="text-2xl font-bold">{career.future_demand}</div>
                  <div className="px-2 py-1 bg-white/20 rounded text-xs font-bold uppercase">Growth</div>
                </div>
              </div>
              <div className="pt-4 border-t border-white/20">
                <div className="flex items-center gap-2 text-sm text-blue-100">
                  <Users className="w-4 h-4" />
                  1.2M+ Professionals worldwide
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
            <h3 className="text-xl font-bold text-slate-900 mb-4">Personality Fit</h3>
            <div className="space-y-4">
              {career.personality_traits.split(",").map((trait, i) => (
                <div key={i} className="flex items-center justify-between">
                  <span className="text-slate-600">{trait.trim()}</span>
                  <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-purple-500" style={{ width: `${80 + Math.random() * 20}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
