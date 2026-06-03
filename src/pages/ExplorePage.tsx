import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Search, Filter, ChevronRight, TrendingUp, Briefcase, GraduationCap, DollarSign } from "lucide-react";
import { cn } from "../constants";

interface ExplorePageProps {
  onSelectCareer: (id: number) => void;
}

export default function ExplorePage({ onSelectCareer }: ExplorePageProps) {
  const [careers, setCareers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  useEffect(() => {
    const fetchCareers = async () => {
      try {
        const res = await fetch("/api/careers");
        if (!res.ok) throw new Error(`Failed to fetch careers: ${res.status}`);
        
        const contentType = res.headers.get("content-type");
        if (!contentType?.includes("application/json")) {
          throw new Error("Server returned non-JSON response for careers list.");
        }
        
        const data = await res.json();
        setCareers(data);
      } catch (err) {
        console.error("ExplorePage Fetch Error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCareers();
  }, []);

  const categories = ["All", "Technology", "Design", "Business", "Science", "Healthcare", "Arts"];

  const filteredCareers = careers.filter(career => {
    const matchesSearch = career.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         career.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "All" || career.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="mb-12 text-center">
        <h1 className="text-4xl font-bold text-slate-900 mb-4 font-display tracking-tight">Explore Careers</h1>
        <p className="text-slate-500 max-w-2xl mx-auto">
          Browse through our extensive database of careers to find the one that resonates with your passion and skills.
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-6 mb-12">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search careers, skills, or industries..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all outline-none shadow-sm"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 no-scrollbar">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                "px-6 py-4 rounded-2xl font-bold text-sm whitespace-nowrap transition-all shadow-sm",
                selectedCategory === cat
                  ? "bg-purple-600 text-white shadow-purple-100"
                  : "bg-white text-slate-600 border border-slate-200 hover:border-purple-200"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredCareers.map((career, i) => (
          <motion.div
            key={career.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            whileHover={{ y: -8 }}
            onClick={() => onSelectCareer(career.id)}
            className="bg-white rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-purple-500/5 transition-all cursor-pointer group flex flex-col h-full overflow-hidden"
          >
            <div className="p-8 flex-1">
              <div className="flex justify-between items-start mb-6">
                <div className="w-14 h-14 bg-purple-50 rounded-2xl flex items-center justify-center group-hover:bg-purple-600 transition-colors">
                  <Briefcase className="text-purple-600 w-7 h-7 group-hover:text-white transition-colors" />
                </div>
                <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-[10px] font-bold uppercase tracking-wider">
                  {career.category}
                </span>
              </div>
              
              <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-purple-600 transition-colors">
                {career.name}
              </h3>
              <p className="text-slate-500 text-sm mb-6 line-clamp-3">
                {career.description}
              </p>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="flex items-center gap-2 text-slate-600">
                  <DollarSign className="w-4 h-4 text-emerald-500" />
                  <span className="text-xs font-bold">{career.salary_range}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <TrendingUp className="w-4 h-4 text-blue-500" />
                  <span className="text-xs font-bold">{career.future_demand}</span>
                </div>
              </div>
            </div>

            <div className="p-6 bg-slate-50 border-t border-slate-100 flex items-center justify-between group-hover:bg-purple-50 transition-colors">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-purple-600" />
                <span className="text-xs font-bold text-slate-600">{career.education_level}</span>
              </div>
              <ChevronRight className="w-5 h-5 text-purple-600 group-hover:translate-x-1 transition-transform" />
            </div>
          </motion.div>
        ))}
      </div>

      {filteredCareers.length === 0 && (
        <div className="text-center py-20">
          <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Search className="text-slate-400 w-10 h-10" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">No careers found</h3>
          <p className="text-slate-500">Try adjusting your search or category filters.</p>
        </div>
      )}
    </div>
  );
}
