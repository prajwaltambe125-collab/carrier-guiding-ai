import React, { useState, useEffect } from "react";
import { 
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  ResponsiveContainer 
} from "recharts";
import { 
  Award, 
  Compass, 
  Map as MapIcon, 
  MessageSquare, 
  TrendingUp, 
  User, 
  ChevronRight,
  Star,
  Zap,
  Clock,
  Brain,
  Search,
  Trophy,
  X,
  Heart,
  Briefcase
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "../constants";

interface DashboardPageProps {
  userId: number;
  onNavigate: (page: any, careerId?: number) => void;
}

export default function DashboardPage({ userId, onNavigate }: DashboardPageProps) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedAchievement, setSelectedAchievement] = useState<any>(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [dashRes, favRes] = await Promise.all([
          fetch(`/api/user/${userId}/dashboard`),
          fetch(`/api/user/${userId}/favorites`)
        ]);
        
        if (!dashRes.ok) throw new Error(`Failed to fetch dashboard: ${dashRes.status}`);
        
        const contentTypeD = dashRes.headers.get("content-type");
        if (!contentTypeD?.includes("application/json")) {
          throw new Error("Server returned non-JSON response for dashboard.");
        }
        
        const dashData = await dashRes.json();
        
        let favData = [];
        if (favRes.ok) {
          const contentTypeF = favRes.headers.get("content-type");
          if (contentTypeF?.includes("application/json")) {
            favData = await favRes.json();
          }
        }
        
        setData({ ...dashData, favorites: favData });
      } catch (err) {
        console.error("DashboardPage Fetch Error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, [userId]);

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  const radarData = [
    { subject: "Tech", A: data.lastAssessment?.results?.Technology || 0, fullMark: 5 },
    { subject: "Design", A: data.lastAssessment?.results?.Design || 0, fullMark: 5 },
    { subject: "Business", A: data.lastAssessment?.results?.Business || 0, fullMark: 5 },
    { subject: "Science", A: data.lastAssessment?.results?.Science || 0, fullMark: 5 },
    { subject: "Arts", A: data.lastAssessment?.results?.Arts || 0, fullMark: 5 },
    { subject: "Health", A: data.lastAssessment?.results?.Healthcare || 0, fullMark: 5 },
  ];

  const quickActions = [
    { label: "Ask AI Assistant", icon: MessageSquare, color: "bg-purple-100 text-purple-600", page: "chat" },
    { label: "View Roadmaps", icon: MapIcon, color: "bg-blue-100 text-blue-600", page: "roadmap" },
    { label: "New Assessment", icon: Compass, color: "bg-teal-100 text-teal-600", page: "assessment" },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
        <div>
          <h1 className="text-4xl font-bold text-slate-900 mb-2 font-display tracking-tight">
            Hello, {data.user?.name ? data.user.name.split(' ')[0] : 'Explorer'}! 👋
          </h1>
          <p className="text-slate-500 font-medium">Your career journey is 35% complete. Keep exploring!</p>
        </div>
        <div className="flex gap-3">
          {quickActions.map((action, i) => (
            <button
              key={i}
              onClick={() => onNavigate(action.page)}
              className={cn(
                "p-3 rounded-xl transition-all shadow-sm hover:shadow-md flex items-center gap-2 font-bold text-sm",
                action.color
              )}
              title={action.label}
            >
              <action.icon className="w-5 h-5" />
              <span className="hidden sm:inline">{action.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Profile & Skills (4 cols) */}
        <div className="lg:col-span-4 space-y-8">
          <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-100">
                <User className="text-white w-8 h-8" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">{data.user?.name}</h3>
                <p className="text-slate-500 text-sm font-medium">{data.user?.education_level}</p>
              </div>
            </div>
            
            <div className="space-y-6">
              <div>
                <div className="flex justify-between text-sm font-bold mb-2">
                  <span className="text-slate-600">Overall Progress</span>
                  <span className="text-purple-600">35%</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-purple-600 w-[35%] rounded-full" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="text-2xl font-bold text-slate-900">4</div>
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Level</div>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="text-2xl font-bold text-slate-900">{data.achievements?.length || 0}</div>
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Badges</div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
            <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <Brain className="text-purple-600 w-5 h-5" />
              Interest Profile
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                  <PolarGrid stroke="#E2E8F0" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748B', fontSize: 12, fontWeight: 600 }} />
                  <Radar
                    name="Interests"
                    dataKey="A"
                    stroke="#7C3AED"
                    fill="#7C3AED"
                    fillOpacity={0.5}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right Column: Career Matches & Activity (8 cols) */}
        <div className="lg:col-span-8 space-y-8">
          <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-2xl font-bold text-slate-900 font-display">Recommended Careers</h3>
                <p className="text-slate-500 text-sm">Based on your latest assessment results</p>
              </div>
              <button 
                onClick={() => onNavigate("results")}
                className="text-purple-600 font-bold text-sm hover:bg-purple-50 px-4 py-2 rounded-lg transition-colors"
              >
                View All Matches
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.lastAssessment?.top_matches?.slice(0, 4).map((match: any, i: number) => (
                <motion.div 
                  key={i} 
                  whileHover={{ y: -4 }}
                  onClick={() => onNavigate("detail", match.careerId)}
                  className="p-6 rounded-3xl border border-slate-100 bg-white hover:border-purple-200 hover:shadow-xl hover:shadow-purple-500/5 transition-all cursor-pointer group relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-24 h-24 bg-purple-50 rounded-full -mr-12 -mt-12 group-hover:bg-purple-100 transition-colors" />
                  
                  <div className="relative z-10">
                    <div className="flex justify-between items-start mb-4">
                      <div className="w-12 h-12 bg-purple-50 rounded-2xl flex items-center justify-center group-hover:bg-purple-600 transition-colors">
                        <TrendingUp className="text-purple-600 w-6 h-6 group-hover:text-white transition-colors" />
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-slate-900">{match.score}%</div>
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Match Score</div>
                      </div>
                    </div>
                    <h4 className="text-lg font-bold text-slate-900 mb-1 group-hover:text-purple-600 transition-colors">{match.careerName}</h4>
                    <p className="text-sm text-slate-500 mb-4 line-clamp-2">A great fit for your {data.user?.skills[0]} and {data.user?.interests[0]} interests.</p>
                    <div className="flex items-center gap-1 text-purple-600 text-sm font-bold">
                      Explore Path <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-slate-900 p-8 rounded-[2rem] text-white shadow-xl shadow-slate-200">
              <h3 className="text-xl font-bold mb-6 flex items-center gap-2 font-display">
                <Award className="text-yellow-400 w-6 h-6" />
                Your Badges
              </h3>
              <div className="grid grid-cols-2 gap-4">
                {data.achievements?.map((ach: any, i: number) => (
                  <motion.div 
                    key={i} 
                    whileHover={{ scale: 1.05 }}
                    onClick={() => setSelectedAchievement(ach)}
                    className="flex flex-col items-center gap-2 p-4 bg-white/5 rounded-2xl border border-white/10 cursor-pointer hover:bg-white/10 transition-colors"
                  >
                    <div className="w-12 h-12 bg-yellow-400/20 rounded-full flex items-center justify-center">
                      <Star className="text-yellow-400 w-6 h-6" />
                    </div>
                    <div className="font-bold text-[10px] text-center uppercase tracking-wider">{ach.type}</div>
                  </motion.div>
                ))}
                {data.achievements?.length === 0 && (
                  <div className="col-span-2 py-8 text-center">
                    <p className="text-slate-400 text-sm italic">Complete your first assessment to earn a badge!</p>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
              <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2 font-display">
                <Heart className="text-pink-500 w-6 h-6" />
                Saved Careers
              </h3>
              <div className="space-y-4">
                {data.favorites?.length > 0 ? (
                  data.favorites.map((fav: any) => (
                    <div 
                      key={fav.id} 
                      onClick={() => onNavigate("detail", fav.id)}
                      className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-purple-200 hover:bg-white transition-all cursor-pointer group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center border border-slate-100 group-hover:bg-purple-600 transition-colors">
                          <Briefcase className="w-5 h-5 text-slate-400 group-hover:text-white transition-colors" />
                        </div>
                        <span className="font-bold text-slate-800 group-hover:text-purple-600 transition-colors">{fav.name}</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-purple-600 group-hover:translate-x-1 transition-all" />
                    </div>
                  ))
                ) : (
                  <div className="py-8 text-center">
                    <p className="text-slate-400 text-sm italic">No saved careers yet. Explore and save your favorites!</p>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
              <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2 font-display">
                <Clock className="text-blue-500 w-6 h-6" />
                Recent Activity
              </h3>
              <div className="space-y-6">
                {[
                  { title: "Completed Career Quiz", time: "Today, 2:30 PM", icon: Compass, color: "bg-purple-100 text-purple-600" },
                  { title: "Explored Software Engineer", time: "Yesterday", icon: Search, color: "bg-blue-100 text-blue-600" },
                  { title: "Generated Roadmap", time: "2 days ago", icon: MapIcon, color: "bg-teal-100 text-teal-600" }
                ].map((activity, i) => (
                  <div key={i} className="flex gap-4 group cursor-pointer">
                    <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform", activity.color)}>
                      <activity.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-bold text-slate-800 text-sm group-hover:text-purple-600 transition-colors">{activity.title}</div>
                      <div className="text-xs text-slate-400">{activity.time}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Achievement Modal */}
      <AnimatePresence>
        {selectedAchievement && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[2.5rem] p-12 max-w-sm w-full text-center relative"
            >
              <button 
                onClick={() => setSelectedAchievement(null)}
                className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-6 h-6" />
              </button>
              <div className="w-24 h-24 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-8">
                <Trophy className="text-yellow-600 w-12 h-12" />
              </div>
              <h3 className="text-3xl font-bold text-slate-900 mb-2">{selectedAchievement.type}</h3>
              <p className="text-slate-500 mb-8">You've unlocked this badge for your dedication to exploring your future career path!</p>
              <button 
                onClick={() => setSelectedAchievement(null)}
                className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all"
              >
                Awesome!
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
