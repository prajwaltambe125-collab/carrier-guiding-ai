export interface UserProfile {
  id?: number;
  name: string;
  age: number;
  education_level: string;
  favorite_subjects: string[];
  skills: string[];
  interests: string[];
  hobbies: string[];
}

export interface Career {
  id: number;
  name: string;
  description: string;
  category: string;
  required_skills: string;
  personality_traits: string;
  education_path: string;
  salary_range: string;
  future_demand: string;
}

export interface AssessmentResult {
  careerId: number;
  careerName: string;
  score: number;
  matchDetails: {
    interest: number;
    skill: number;
    personality: number;
    demand: number;
  };
}

export interface RoadmapStep {
  title: string;
  description: string;
  duration: string;
  resources: string;
}
