export interface Course {
  id: string;
  title: string;
  description: string;
  category: string;
  durationMinutes: number;
  xpReward: number;
  level: string;
  image: string;
  lessons: Lesson[];
  completed?: boolean;
}

export interface Lesson {
  id: string;
  title: string;
  videoDuration: string;
  summary: string;
  quiz: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export interface BusinessPlan {
  id?: string;
  created_by?: string;
  businessName: string;
  tagline: string;
  targetAudience: string;
  revenueModel: string;
  pricing: string;
  aiPromptIdea: string;
  estimatedRevenue: string;
  created_at?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export interface UserProfile {
  id: string;
  name: string;
  age: number;
  xp: number;
  level: number;
  streakDays: number;
  plan: 'free' | 'pro' | 'enterprise';
  completedLessons: string[];
}
