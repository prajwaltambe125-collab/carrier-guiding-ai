import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  MessageSquare, 
  Send, 
  Mic, 
  MicOff, 
  Bot, 
  User, 
  Sparkles,
  Loader2,
  Volume2,
  VolumeX
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import { UserProfile, Career } from "../types";

interface AIChatPageProps {
  userId: number;
}

export default function AIChatPage({ userId }: AIChatPageProps) {
  const [messages, setMessages] = useState<{ role: "user" | "ai"; content: string }[]>([
    { role: "ai", content: "Hello! I'm your CareerCompass Assistant. How can I help you today? You can ask me about career paths, skills to learn, or even for a personalized roadmap!" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [careers, setCareers] = useState<Career[]>([]);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [uRes, cRes, dRes] = await Promise.all([
          fetch(`/api/user/${userId}`),
          fetch("/api/careers"),
          fetch(`/api/user/${userId}/dashboard`)
        ]);
        
        if (!uRes.ok || !cRes.ok || !dRes.ok) {
          throw new Error(`Failed to fetch data: ${uRes.status} ${cRes.status} ${dRes.status}`);
        }
        
        const contentTypeU = uRes.headers.get("content-type");
        const contentTypeD = dRes.headers.get("content-type");
        const contentTypeC = cRes.headers.get("content-type");

        if (!contentTypeU?.includes("application/json") || 
            !contentTypeD?.includes("application/json") ||
            !contentTypeC?.includes("application/json")) {
          throw new Error("Server returned non-JSON response. Please check if the server is running correctly.");
        }

        const profile = await uRes.json();
        const dashboard = await dRes.json();
        const careersData = await cRes.json();
        
        if (profile) {
          setUserProfile({
            ...profile,
            lastAssessment: dashboard.lastAssessment
          });
        }
        setCareers(careersData);
      } catch (err) {
        console.error("AIChatPage Fetch Error:", err);
      }
    };
    fetchData();

    // Initialize Speech Recognition
    if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = () => setIsListening(false);
      recognitionRef.current.onend = () => setIsListening(false);
    }
  }, [userId]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: "user", content: userMsg }]);
    setLoading(true);

    if (!userProfile) {
      setMessages(prev => [...prev, { role: "ai", content: "I'm still loading your profile. Please wait a moment." }]);
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/career-advice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, message: userMsg })
      });

      if (!res.ok) {
        throw new Error(`API error: ${res.status}`);
      }

      const data = await res.json();
      const response = data.advice;
      setMessages(prev => [...prev, { role: "ai", content: response || "I'm sorry, I couldn't process that." }]);
      
      // Auto-speak the response if enabled
      if (isSpeaking) {
        speak(response || "");
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: "ai", content: "Error: Could not connect to the AI service." }]);
    } finally {
      setLoading(false);
    }
  };

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  const speak = (text: string) => {
    const synth = window.speechSynthesis;
    const utterance = new SpeechSynthesisUtterance(text.replace(/[#*]/g, ''));
    utterance.onend = () => setIsSpeaking(false);
    synth.speak(utterance);
    setIsSpeaking(true);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 h-[calc(100vh-120px)] flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-200">
            <Bot className="text-white w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Career Assistant</h1>
            <div className="flex items-center gap-2 text-sm text-green-600 font-medium">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              Online & Ready to Help
            </div>
          </div>
        </div>
        <button 
          onClick={() => setIsSpeaking(!isSpeaking)}
          className={`p-3 rounded-xl transition-all ${isSpeaking ? 'bg-purple-100 text-purple-600' : 'bg-slate-100 text-slate-400'}`}
        >
          {isSpeaking ? <Volume2 /> : <VolumeX />}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto mb-6 pr-4 space-y-6 scrollbar-thin scrollbar-thumb-slate-200">
        {messages.map((msg, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div className={`flex gap-3 max-w-[85%] ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                msg.role === "user" ? "bg-blue-600" : "bg-purple-100"
              }`}>
                {msg.role === "user" ? <User className="text-white w-5 h-5" /> : <Bot className="text-purple-600 w-5 h-5" />}
              </div>
              <div className={`p-4 rounded-2xl ${
                msg.role === "user" 
                  ? "bg-blue-600 text-white rounded-tr-none" 
                  : "bg-white border border-slate-100 shadow-sm rounded-tl-none"
              }`}>
                <div className="prose prose-slate max-w-none prose-sm">
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="flex gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
                <Loader2 className="text-purple-600 w-5 h-5 animate-spin" />
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm rounded-tl-none flex gap-1">
                <span className="w-2 h-2 bg-slate-200 rounded-full animate-bounce" />
                <span className="w-2 h-2 bg-slate-200 rounded-full animate-bounce delay-75" />
                <span className="w-2 h-2 bg-slate-200 rounded-full animate-bounce delay-150" />
              </div>
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      <div className="relative">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
          <button 
            onClick={toggleListening}
            className={`p-2 rounded-lg transition-all ${isListening ? 'bg-red-100 text-red-600 animate-pulse' : 'text-slate-400 hover:bg-slate-100'}`}
          >
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>
        </div>
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyPress={e => e.key === "Enter" && handleSend()}
          placeholder="Ask me anything about your career..."
          className="w-full pl-14 pr-16 py-4 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-purple-500 outline-none shadow-lg shadow-slate-100 transition-all"
        />
        <button
          onClick={handleSend}
          disabled={!input.trim() || loading}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-all disabled:opacity-50"
        >
          <Send className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
