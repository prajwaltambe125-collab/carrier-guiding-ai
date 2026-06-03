import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";
import { getCareerAdvice, generateRoadmap } from "./src/services/groqService.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = new Database("career_compass.db");
db.pragma("foreign_keys = ON");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    age INTEGER,
    education_level TEXT,
    favorite_subjects TEXT,
    skills TEXT,
    interests TEXT,
    hobbies TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS careers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE,
    description TEXT,
    category TEXT,
    required_skills TEXT,
    personality_traits TEXT,
    education_path TEXT,
    salary_range TEXT,
    future_demand TEXT
  );

  CREATE TABLE IF NOT EXISTS assessments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    results TEXT,
    top_matches TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS achievements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    type TEXT,
    unlocked_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS favorites (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    career_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(career_id) REFERENCES careers(id),
    UNIQUE(user_id, career_id)
  );
`);

// Seed Careers if empty
const careerCount = db.prepare("SELECT COUNT(*) as count FROM careers").get() as { count: number };
if (careerCount.count === 0) {
  const careers = [
    { name: "Software Engineer", description: "Develops and maintains software systems.", category: "Technology", skills: "Coding, Problem Solving, Logic", personality: "Analytical, Persistent", education: "CS Degree or Bootcamp", salary: "$80k - $180k", demand: "High" },
    { name: "Data Scientist", description: "Analyzes complex data to find insights.", category: "Technology", skills: "Statistics, Python, SQL", personality: "Curious, Detail-oriented", education: "Math/CS Degree", salary: "$90k - $160k", demand: "Very High" },
    { name: "AI Engineer", description: "Builds and deploys AI models.", category: "Technology", skills: "Machine Learning, Math, Python", personality: "Innovative, Logical", education: "Advanced CS Degree", salary: "$110k - $220k", demand: "Explosive" },
    { name: "UI/UX Designer", description: "Designs user interfaces and experiences.", category: "Design", skills: "Design Tools, Empathy, Prototyping", personality: "Creative, Empathetic", education: "Design Degree or Portfolio", salary: "$70k - $140k", demand: "High" },
    { name: "Mechanical Engineer", description: "Designs and builds physical machines.", category: "Engineering", skills: "CAD, Physics, Math", personality: "Practical, Systematic", education: "Mechanical Engineering Degree", salary: "$75k - $130k", demand: "Steady" },
    { name: "Game Developer", description: "Creates interactive video games.", category: "Arts/Tech", skills: "C++, Unity, Game Design", personality: "Creative, Technical", education: "CS or Game Design Degree", salary: "$65k - $150k", demand: "High" },
    { name: "Digital Marketer", description: "Promotes products online.", category: "Business", skills: "SEO, Content, Analytics", personality: "Communicative, Strategic", education: "Marketing/Business Degree", salary: "$50k - $120k", demand: "High" },
    { name: "Entrepreneur", description: "Starts and manages businesses.", category: "Business", skills: "Leadership, Risk-taking, Finance", personality: "Resilient, Visionary", education: "Experience/Business Degree", salary: "Variable", demand: "High" },
    { name: "Doctor", description: "Diagnoses and treats illnesses.", category: "Healthcare", skills: "Medical Knowledge, Empathy", personality: "Caring, Diligent", education: "Medical Degree", salary: "$150k - $400k", demand: "Very High" },
    { name: "Teacher", description: "Educates students in various subjects.", category: "Education", skills: "Communication, Patience", personality: "Nurturing, Organized", education: "Education Degree", salary: "$45k - $90k", demand: "Steady" },
    { name: "Psychologist", description: "Studies mental processes and behavior.", category: "Healthcare", skills: "Listening, Analysis, Empathy", personality: "Empathetic, Patient", education: "Psychology PhD/Masters", salary: "$70k - $130k", demand: "High" },
    { name: "Architect", description: "Designs buildings and structures.", category: "Design/Engineering", skills: "Drawing, Math, Regulations", personality: "Visionary, Precise", education: "Architecture Degree", salary: "$70k - $140k", demand: "Steady" },
    { name: "Cybersecurity Specialist", description: "Protects systems from cyber attacks.", category: "Technology", skills: "Networking, Security Tools", personality: "Vigilant, Analytical", education: "CS/Security Degree", salary: "$90k - $170k", demand: "Very High" },
    { name: "Biotechnologist", description: "Uses biological systems for tech.", category: "Science", skills: "Biology, Lab Work, Research", personality: "Methodical, Patient", education: "Biology/Biotech Degree", salary: "$65k - $130k", demand: "High" },
    { name: "Product Manager", description: "Guides the development of a product.", category: "Business/Tech", skills: "Strategy, Communication, Data", personality: "Leader, Organized", education: "Business/CS Degree", salary: "$90k - $180k", demand: "High" },
    { name: "Content Creator", description: "Produces engaging digital content.", category: "Arts", skills: "Video Editing, Storytelling, Social Media", personality: "Creative, Outgoing", education: "Experience/Portfolio", salary: "Variable", demand: "Very High" },
    { name: "Environmental Scientist", description: "Studies the environment to solve problems.", category: "Science", skills: "Research, Data Analysis, Biology", personality: "Methodical, Passionate", education: "Environmental Science Degree", salary: "$60k - $110k", demand: "High" },
    { name: "Financial Analyst", description: "Assesses financial data for businesses.", category: "Business", skills: "Excel, Math, Analysis", personality: "Detail-oriented, Analytical", education: "Finance/Math Degree", salary: "$70k - $130k", demand: "Steady" },
    { name: "Nurse", description: "Provides patient care and support.", category: "Healthcare", skills: "Medical Knowledge, Empathy, Stamina", personality: "Caring, Resilient", education: "Nursing Degree", salary: "$60k - $120k", demand: "Very High" },
    { name: "Graphic Designer", description: "Creates visual concepts for brands.", category: "Design", skills: "Photoshop, Illustrator, Creativity", personality: "Artistic, Visual", education: "Design Degree/Portfolio", salary: "$45k - $85k", demand: "Steady" },
    { name: "Chef", description: "Prepares and manages food services.", category: "Arts", skills: "Cooking, Management, Creativity", personality: "Disciplined, Creative", education: "Culinary School/Experience", salary: "$40k - $100k", demand: "Steady" },
    { name: "Lawyer", description: "Advises and represents clients in legal matters.", category: "Business", skills: "Research, Writing, Oratory", personality: "Persuasive, Analytical", education: "Law Degree", salary: "$80k - $250k", demand: "Steady" }
  ];

  const insert = db.prepare("INSERT INTO careers (name, description, category, required_skills, personality_traits, education_path, salary_range, future_demand) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
  for (const c of careers) {
    insert.run(c.name, c.description, c.category, c.skills, c.personality, c.education, c.salary, c.demand);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/careers", (req, res) => {
    try {
      const careers = db.prepare("SELECT * FROM careers").all();
      res.json(careers);
    } catch (error: any) {
      console.error("Fetch careers error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/careers/:id", (req, res) => {
    try {
      const career = db.prepare("SELECT * FROM careers WHERE id = ?").get(req.params.id);
      if (!career) return res.status(404).json({ error: "Career not found" });
      res.json(career);
    } catch (error: any) {
      console.error("Fetch career error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/profile", (req, res) => {
    try {
      const { name, age, education_level, favorite_subjects, skills, interests, hobbies } = req.body;
      if (!name) return res.status(400).json({ error: "Name is required" });

      const result = db.prepare(`
        INSERT INTO users (name, age, education_level, favorite_subjects, skills, interests, hobbies)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(
        name, 
        age || 18, 
        education_level || "High School", 
        JSON.stringify(favorite_subjects || []), 
        JSON.stringify(skills || []), 
        JSON.stringify(interests || []), 
        JSON.stringify(hobbies || [])
      );
      res.json({ id: result.lastInsertRowid });
    } catch (error: any) {
      console.error("Profile creation error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/user/:id", (req, res) => {
    try {
      const user = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id) as any;
      if (user) {
        user.favorite_subjects = JSON.parse(user.favorite_subjects || "[]");
        user.skills = JSON.parse(user.skills || "[]");
        user.interests = JSON.parse(user.interests || "[]");
        user.hobbies = JSON.parse(user.hobbies || "[]");
        res.json(user);
      } else {
        res.status(404).json({ error: "User not found" });
      }
    } catch (error: any) {
      console.error("Fetch user error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/assessment", (req, res) => {
    try {
      const { user_id, results, top_matches } = req.body;
      if (!user_id) return res.status(400).json({ error: "User ID is required" });

      const result = db.prepare(`
        INSERT INTO assessments (user_id, results, top_matches)
        VALUES (?, ?, ?)
      `).run(user_id, JSON.stringify(results || {}), JSON.stringify(top_matches || []));
      res.json({ id: result.lastInsertRowid });
    } catch (error: any) {
      console.error("Assessment error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/user/:id/dashboard", (req, res) => {
    try {
      const user = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id);
      if (!user) return res.status(404).json({ error: "User not found" });

      const assessment = db.prepare("SELECT * FROM assessments WHERE user_id = ? ORDER BY created_at DESC LIMIT 1").get(req.params.id) as any;
      const achievements = db.prepare("SELECT * FROM achievements WHERE user_id = ?").all(req.params.id);
      
      res.json({
        user,
        lastAssessment: assessment ? {
          ...assessment,
          results: JSON.parse(assessment.results || "{}"),
          top_matches: JSON.parse(assessment.top_matches || "[]")
        } : null,
        achievements
      });
    } catch (error: any) {
      console.error("Dashboard error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/achievements", (req, res) => {
    try {
      const { user_id, type } = req.body;
      const existing = db.prepare("SELECT * FROM achievements WHERE user_id = ? AND type = ?").get(user_id, type);
      if (!existing) {
        db.prepare("INSERT INTO achievements (user_id, type) VALUES (?, ?)").run(user_id, type);
      }
      res.json({ success: true });
    } catch (error: any) {
      console.error("Achievement error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/user/:id/favorites", (req, res) => {
    const favorites = db.prepare(`
      SELECT c.* FROM careers c
      JOIN favorites f ON c.id = f.career_id
      WHERE f.user_id = ?
    `).all(req.params.id);
    res.json(favorites);
  });

  app.post("/api/user/:id/favorites", (req, res) => {
    try {
      const { careerId } = req.body;
      db.prepare("INSERT OR IGNORE INTO favorites (user_id, career_id) VALUES (?, ?)").run(req.params.id, careerId);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/career-advice", async (req, res) => {
    try {
      const { userId, message } = req.body;
      if (!userId || !message) {
        return res.status(400).json({ error: "userId and message are required" });
      }

      const user = db.prepare("SELECT * FROM users WHERE id = ?").get(userId) as any;
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const careers = db.prepare("SELECT * FROM careers").all();
      const advice = await getCareerAdvice(user, careers, message);
      res.json({ advice });
    } catch (error: any) {
      console.error("Career advice error:", error);
      res.status(500).json({ error: "Failed to get career advice" });
    }
  });

  app.post("/api/generate-roadmap", async (req, res) => {
    try {
      const { userId, careerName } = req.body;
      if (!userId || !careerName) {
        return res.status(400).json({ error: "userId and careerName are required" });
      }

      const user = db.prepare("SELECT * FROM users WHERE id = ?").get(userId) as any;
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const roadmap = await generateRoadmap(careerName, user);
      res.json({ roadmap });
    } catch (error: any) {
      console.error("Roadmap generation error:", error);
      res.status(500).json({ error: "Failed to generate roadmap" });
    }
  });

  app.delete("/api/user/:id/favorites/:careerId", (req, res) => {
    try {
      db.prepare("DELETE FROM favorites WHERE user_id = ? AND career_id = ?").run(req.params.id, req.params.careerId);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
