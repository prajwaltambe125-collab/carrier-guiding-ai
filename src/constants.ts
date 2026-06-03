import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "Which activity excites you most?",
    options: [
      { text: "Solving complex puzzles", category: "Technology" },
      { text: "Designing visuals", category: "Design" },
      { text: "Helping people", category: "Healthcare" },
      { text: "Building machines", category: "Engineering" }
    ]
  },
  {
    id: 2,
    question: "How do you prefer to spend your free time?",
    options: [
      { text: "Reading about new tech", category: "Technology" },
      { text: "Sketching or painting", category: "Arts" },
      { text: "Volunteering", category: "Healthcare" },
      { text: "Managing a small project", category: "Business" }
    ]
  },
  {
    id: 3,
    question: "What's your favorite subject in school?",
    options: [
      { text: "Mathematics", category: "Science" },
      { text: "Computer Science", category: "Technology" },
      { text: "Biology", category: "Healthcare" },
      { text: "Economics", category: "Business" }
    ]
  },
  {
    id: 4,
    question: "Which work environment sounds best?",
    options: [
      { text: "A high-tech lab", category: "Science" },
      { text: "A creative studio", category: "Design" },
      { text: "A busy hospital", category: "Healthcare" },
      { text: "A modern corporate office", category: "Business" }
    ]
  },
  {
    id: 5,
    question: "What kind of problems do you like to solve?",
    options: [
      { text: "Logical bugs in code", category: "Technology" },
      { text: "Visual layout issues", category: "Design" },
      { text: "Human health issues", category: "Healthcare" },
      { text: "Market inefficiencies", category: "Business" }
    ]
  },
  {
    id: 6,
    question: "If you were to write a book, what would it be about?",
    options: [
      { text: "The future of AI", category: "Technology" },
      { text: "Modern art history", category: "Arts" },
      { text: "Medical breakthroughs", category: "Science" },
      { text: "How to start a business", category: "Business" }
    ]
  },
  {
    id: 7,
    question: "Which tool would you rather master?",
    options: [
      { text: "A programming language", category: "Technology" },
      { text: "Graphic design software", category: "Design" },
      { text: "A stethoscope", category: "Healthcare" },
      { text: "A financial spreadsheet", category: "Business" }
    ]
  },
  {
    id: 8,
    question: "What motivates you most?",
    options: [
      { text: "Innovation", category: "Technology" },
      { text: "Self-expression", category: "Arts" },
      { text: "Helping others", category: "Healthcare" },
      { text: "Financial success", category: "Business" }
    ]
  },
  {
    id: 9,
    question: "How do you handle complex tasks?",
    options: [
      { text: "Break them into logical steps", category: "Technology" },
      { text: "Visualize the end result", category: "Design" },
      { text: "Ask for expert advice", category: "Healthcare" },
      { text: "Organize a team", category: "Business" }
    ]
  },
  {
    id: 10,
    question: "Which of these sounds like a fun weekend project?",
    options: [
      { text: "Building a website", category: "Technology" },
      { text: "Redecorating a room", category: "Design" },
      { text: "Learning first aid", category: "Healthcare" },
      { text: "Planning a budget", category: "Business" }
    ]
  },
  {
    id: 11,
    question: "What's your ideal role in a team?",
    options: [
      { text: "The technical expert", category: "Technology" },
      { text: "The creative visionary", category: "Design" },
      { text: "The supportive caregiver", category: "Healthcare" },
      { text: "The strategic leader", category: "Business" }
    ]
  },
  {
    id: 12,
    question: "Which industry interests you most?",
    options: [
      { text: "Software & Apps", category: "Technology" },
      { text: "Fashion & Media", category: "Arts" },
      { text: "Medicine & Wellness", category: "Healthcare" },
      { text: "Finance & Trade", category: "Business" }
    ]
  },
  {
    id: 13,
    question: "What kind of impact do you want to make?",
    options: [
      { text: "Technological advancement", category: "Technology" },
      { text: "Cultural enrichment", category: "Arts" },
      { text: "Saving lives", category: "Healthcare" },
      { text: "Economic growth", category: "Business" }
    ]
  },
  {
    id: 14,
    question: "Which skill would you like to improve?",
    options: [
      { text: "Algorithmic thinking", category: "Technology" },
      { text: "Visual communication", category: "Design" },
      { text: "Empathy and listening", category: "Healthcare" },
      { text: "Negotiation", category: "Business" }
    ]
  },
  {
    id: 15,
    question: "What's your favorite type of game?",
    options: [
      { text: "Strategy/Puzzle", category: "Technology" },
      { text: "Creative/Sandbox", category: "Arts" },
      { text: "Simulation/Roleplay", category: "Healthcare" },
      { text: "Tycoon/Management", category: "Business" }
    ]
  }
];
