import React, { useState } from "react";
import { motion } from "motion/react";
import { User, GraduationCap, Book, Brain, Heart, Sparkles, ArrowRight } from "lucide-react";

interface ProfileSetupPageProps {
  onComplete: (userId: number) => void;
}

export default function ProfileSetupPage({ onComplete }: ProfileSetupPageProps) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: "",
    age: 18,
    education_level: "High School",
    favorite_subjects: [] as string[],
    skills: [] as string[],
    interests: [] as string[],
    hobbies: [] as string[]
  });

  const [loading, setLoading] = useState(false);

  const subjects = ["Mathematics", "Physics", "Biology", "Computer Science", "History", "Literature", "Art", "Economics"];
  const skills = ["Problem Solving", "Coding", "Writing", "Public Speaking", "Design", "Leadership", "Analysis", "Creativity"];
  const interests = ["Technology", "Healthcare", "Business", "Arts", "Environment", "Social Work", "Space", "Gaming"];

  const toggleItem = (field: keyof typeof formData, item: string) => {
    setFormData(prev => {
      const current = prev[field] as string[];
      if (current.includes(item)) {
        return { ...prev, [field]: current.filter(i => i !== item) };
      }
      return { ...prev, [field]: [...current, item] };
    });
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      if (!res.ok) throw new Error(`Failed to save profile: ${res.status}`);
      
      const contentType = res.headers.get("content-type");
      if (!contentType?.includes("application/json")) {
        throw new Error("Server returned non-JSON response for profile creation.");
      }
      
      const data = await res.json();
      onComplete(data.id);
    } catch (err) {
      console.error("ProfileSetupPage Submit Error:", err);
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="text-purple-600 w-8 h-8" />
              </div>
              <h2 className="text-3xl font-bold text-slate-900">Tell us about yourself</h2>
              <p className="text-slate-500">Let's start with the basics to personalize your journey.</p>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Full Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-purple-500 outline-none transition-all"
                  placeholder="e.g. Alex Johnson"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Age</label>
                  <input
                    type="number"
                    value={formData.age}
                    onChange={e => setFormData({ ...formData, age: parseInt(e.target.value) })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-purple-500 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Education Level</label>
                  <select
                    value={formData.education_level}
                    onChange={e => setFormData({ ...formData, education_level: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-purple-500 outline-none transition-all"
                  >
                    <option>High School</option>
                    <option>Undergraduate</option>
                    <option>Graduate</option>
                    <option>Professional</option>
                  </select>
                </div>
              </div>
            </div>
          </motion.div>
        );
      case 2:
        return (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Book className="text-blue-600 w-8 h-8" />
              </div>
              <h2 className="text-3xl font-bold text-slate-900">Academic Interests</h2>
              <p className="text-slate-500">Select the subjects you enjoy most in school.</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {subjects.map(s => (
                <button
                  key={s}
                  onClick={() => toggleItem("favorite_subjects", s)}
                  className={`p-4 rounded-xl border-2 transition-all text-left ${
                    formData.favorite_subjects.includes(s)
                      ? "border-blue-500 bg-blue-50 text-blue-700"
                      : "border-slate-100 hover:border-slate-200 text-slate-600"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </motion.div>
        );
      case 3:
        return (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Brain className="text-teal-600 w-8 h-8" />
              </div>
              <h2 className="text-3xl font-bold text-slate-900">Skills & Interests</h2>
              <p className="text-slate-500">What are you good at and what excites you?</p>
            </div>
            <div className="space-y-6">
              <div>
                <h4 className="font-semibold text-slate-700 mb-3">Skills</h4>
                <div className="flex flex-wrap gap-2">
                  {skills.map(s => (
                    <button
                      key={s}
                      onClick={() => toggleItem("skills", s)}
                      className={`px-4 py-2 rounded-full border transition-all ${
                        formData.skills.includes(s)
                          ? "bg-teal-500 border-teal-500 text-white"
                          : "border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="font-semibold text-slate-700 mb-3">Interests</h4>
                <div className="flex flex-wrap gap-2">
                  {interests.map(i => (
                    <button
                      key={i}
                      onClick={() => toggleItem("interests", i)}
                      className={`px-4 py-2 rounded-full border transition-all ${
                        formData.interests.includes(i)
                          ? "bg-orange-500 border-orange-500 text-white"
                          : "border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {i}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="mb-12">
        <div className="flex justify-between mb-2">
          <span className="text-sm font-bold text-purple-600 uppercase tracking-wider">Step {step} of 3</span>
          <span className="text-sm font-bold text-slate-400">{Math.round((step / 3) * 100)}% Complete</span>
        </div>
        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${(step / 3) * 100}%` }}
            className="h-full bg-gradient-to-r from-purple-600 to-blue-600"
          />
        </div>
      </div>

      <div className="bg-white p-8 md:p-12 rounded-[2rem] shadow-xl shadow-slate-200/50 border border-slate-100">
        {renderStep()}

        <div className="mt-12 flex justify-between">
          {step > 1 && (
            <button
              onClick={() => setStep(step - 1)}
              className="px-8 py-3 text-slate-600 font-bold hover:bg-slate-50 rounded-xl transition-all"
            >
              Back
            </button>
          )}
          <button
            onClick={() => {
              if (step < 3) setStep(step + 1);
              else handleSubmit();
            }}
            disabled={loading || (step === 1 && !formData.name)}
            className="ml-auto px-10 py-4 bg-slate-900 text-white rounded-xl font-bold flex items-center gap-2 hover:bg-slate-800 transition-all disabled:opacity-50"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <Sparkles className="animate-spin w-5 h-5" />
                Saving...
              </span>
            ) : step === 3 ? (
              "Complete Profile"
            ) : (
              <>
                Next Step
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
