import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Compass, 
  User, 
  LayoutDashboard, 
  MessageSquare, 
  Map, 
  Search, 
  Award,
  Menu,
  X,
  ChevronRight,
  Mic,
  Send,
  Loader2,
  BrainCircuit,
  Rocket,
  Target,
  ArrowRight
} from "lucide-react";
import { cn } from "./constants";
import LandingPage from "./pages/LandingPage";
import AssessmentPage from "./pages/AssessmentPage";
import ResultsPage from "./pages/ResultsPage";
import CareerDetailPage from "./pages/CareerDetailPage";
import AIChatPage from "./pages/AIChatPage";
import RoadmapPage from "./pages/RoadmapPage";
import DashboardPage from "./pages/DashboardPage";
import ProfileSetupPage from "./pages/ProfileSetupPage";
import ExplorePage from "./pages/ExplorePage";
import { ToastProvider } from "./components/Toast";

type Page = "landing" | "profile" | "assessment" | "results" | "detail" | "chat" | "roadmap" | "dashboard" | "explore";

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>("landing");
  const [userId, setUserId] = useState<number | null>(() => {
    const saved = localStorage.getItem("career_compass_user_id");
    if (!saved) return null;
    const parsed = parseInt(saved);
    return isNaN(parsed) ? null : parsed;
  });
  const [selectedCareerId, setSelectedCareerId] = useState<number | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    if (userId) {
      localStorage.setItem("career_compass_user_id", userId.toString());
      // Verify user exists in database
      fetch(`/api/user/${userId}`)
        .then(res => {
          if (!res.ok) return null;
          const contentType = res.headers.get("content-type");
          if (!contentType?.includes("application/json")) return null;
          return res.json();
        })
        .then(user => {
          if (!user) {
            localStorage.removeItem("career_compass_user_id");
            setUserId(null);
            setCurrentPage("landing");
          }
        })
        .catch(err => {
          console.error("App User Verification Error:", err);
        });
    }
  }, [userId]);

  const navigate = (page: Page, careerId?: number) => {
    setCurrentPage(page);
    if (careerId !== undefined) setSelectedCareerId(careerId);
    setIsSidebarOpen(false);
    window.scrollTo(0, 0);
  };

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "explore", label: "Explore", icon: Search },
    { id: "assessment", label: "Assessment", icon: Compass },
    { id: "chat", label: "AI Assistant", icon: MessageSquare },
    { id: "roadmap", label: "Roadmaps", icon: Map },
  ];

  const renderPage = () => {
    switch (currentPage) {
      case "landing":
        return <LandingPage onStart={() => navigate(userId ? "dashboard" : "profile")} />;
      case "profile":
        return <ProfileSetupPage onComplete={(id) => { setUserId(id); navigate("assessment"); }} />;
      case "assessment":
        return <AssessmentPage userId={userId!} onComplete={() => navigate("results")} />;
      case "results":
        return <ResultsPage userId={userId!} onSelectCareer={(id) => navigate("detail", id)} />;
      case "detail":
        return <CareerDetailPage userId={userId!} careerId={selectedCareerId!} onGenerateRoadmap={() => navigate("roadmap")} onBack={() => navigate("explore")} />;
      case "chat":
        return <AIChatPage userId={userId!} />;
      case "roadmap":
        return <RoadmapPage userId={userId!} careerId={selectedCareerId} />;
      case "dashboard":
        return <DashboardPage userId={userId!} onNavigate={navigate} />;
      case "explore":
        return <ExplorePage onSelectCareer={(id) => navigate("detail", id)} />;
      default:
        return <LandingPage onStart={() => navigate("profile")} />;
    }
  };

  return (
    <ToastProvider>
      <div className="min-h-screen bg-[#F8FAFC] font-['Inter'] text-slate-900 overflow-x-hidden">
      {/* Navigation */}
      {currentPage !== "landing" && (
        <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
            <div 
              className="flex items-center gap-2 cursor-pointer" 
              onClick={() => navigate("landing")}
            >
              <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-200">
                <Compass className="text-white w-6 h-6" />
              </div>
              <span className="font-['Poppins'] font-bold text-xl tracking-tight bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                CareerCompass AI
              </span>
            </div>

            <div className="hidden lg:flex flex-1 max-w-md mx-8">
              <div className="relative w-full group">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4 group-focus-within:text-purple-600 transition-colors" />
                <input 
                  type="text" 
                  placeholder="Quick search careers..." 
                  onFocus={() => navigate("explore")}
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all outline-none"
                />
              </div>
            </div>

            <div className="hidden md:flex items-center gap-6">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => navigate(item.id as Page)}
                  className={cn(
                    "flex items-center gap-2 px-3 py-2 rounded-lg transition-all font-medium",
                    currentPage === item.id 
                      ? "bg-purple-50 text-purple-600" 
                      : "text-slate-600 hover:bg-slate-50"
                  )}
                >
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </button>
              ))}
              <div className="w-px h-6 bg-slate-200 mx-2" />
              <button 
                onClick={() => navigate("dashboard")}
                className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-colors"
              >
                <User className="w-5 h-5 text-slate-600" />
              </button>
            </div>

            <button 
              className="md:hidden p-2 text-slate-600"
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            >
              {isSidebarOpen ? <X /> : <Menu />}
            </button>
          </div>
        </nav>
      )}

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-[60] bg-white md:hidden"
          >
            <div className="p-4 flex flex-col h-full">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-2">
                  <Compass className="text-purple-600 w-8 h-8" />
                  <span className="font-bold text-xl">CareerCompass</span>
                </div>
                <button onClick={() => setIsSidebarOpen(false)}>
                  <X className="w-6 h-6 text-slate-600" />
                </button>
              </div>
              <div className="flex flex-col gap-4">
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => navigate(item.id as Page)}
                    className={cn(
                      "flex items-center gap-4 p-4 rounded-xl text-lg font-medium",
                      currentPage === item.id 
                        ? "bg-purple-50 text-purple-600" 
                        : "text-slate-600"
                    )}
                  >
                    <item.icon className="w-6 h-6" />
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className={cn(currentPage !== "landing" && "pt-16")}>
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer */}
      {currentPage !== "landing" && (
        <footer className="bg-slate-900 text-slate-400 py-12 mt-20">
          <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center gap-2 mb-4">
                <Compass className="text-purple-400 w-6 h-6" />
                <span className="text-white font-bold text-xl">CareerCompass AI</span>
              </div>
              <p className="max-w-sm">
                Empowering students to find their true calling through AI-driven insights and personalized guidance.
              </p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Platform</h4>
              <ul className="space-y-2">
                <li><button onClick={() => navigate("assessment")} className="hover:text-white transition-colors">Career Quiz</button></li>
                <li><button onClick={() => navigate("chat")} className="hover:text-white transition-colors">AI Assistant</button></li>
                <li><button onClick={() => navigate("roadmap")} className="hover:text-white transition-colors">Roadmaps</button></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Support</h4>
              <ul className="space-y-2">
                <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
              </ul>
            </div>
          </div>
          <div className="max-w-7xl mx-auto px-4 mt-12 pt-8 border-t border-slate-800 text-center text-sm">
            © 2026 CareerCompass AI. All rights reserved.
          </div>
        </footer>
      )}
    </div>
  </ToastProvider>
  );
}
