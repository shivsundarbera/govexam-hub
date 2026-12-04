const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

interface ApiOptions extends RequestInit {
  token?: string | null;
}

export async function api<T>(endpoint: string, options: ApiOptions = {}): Promise<T> {
  const { token, headers, body, ...rest } = options;
  const isFormData = body instanceof FormData;

  const res = await fetch(`${API_URL}${endpoint}`, {
    ...rest,
    body,
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || 'Request failed');
  return data;
}

export interface MembershipSummary {
  planId: 'free' | 'basic' | 'pro';
  planName: string;
  priceLabel: string;
  expiresAt: string | null;
  isPremium: boolean;
  isStaff: boolean;
  limits: {
    mockTestsPerMonth: number;
    chatMessagesPerDay: number;
    fullSolutionsPerDay: number;
    dailyQuizQuestions: number;
    studyPlan: boolean;
    detailedReports: boolean;
  };
  usage: {
    mockTestsThisMonth: number;
    chatMessagesToday: number;
    fullSolutionsToday: number;
  };
  remaining: {
    mockTestsThisMonth: number | null;
    chatMessagesToday: number | null;
    fullSolutionsToday: number | null;
    dailyQuizQuestions: number | null;
  };
}

export interface StudyPlan {
  id: string;
  name: string;
  tagline: string;
  price: number;
  priceLabel: string;
  period: string;
  yearlyPrice: number | null;
  yearlyPriceLabel: string | null;
  popular: boolean;
  features: string[];
  locked: string[];
}

export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'moderator' | 'admin';
  preferredLang?: string;
  membership?: MembershipSummary;
}

export interface Exam {
  _id: string;
  name: string;
  slug: string;
  category: string;
  description: string;
}

export interface Question {
  _id: string;
  questionText: string;
  year: number;
  difficulty: string;
  questionType: string;
  options?: { id: string; text: string }[];
  examId?: { name: string; slug: string };
  subjectId?: { name: string };
  topicId?: { name: string };
  tags?: string[];
}

export interface Solution {
  explanation: string;
  steps?: { order: number; title: string; content: string; formula?: string }[];
  alternativeMethods?: { title: string; explanation: string }[];
  images?: string[];
  locked?: boolean;
  upgradeMessage?: string;
}

export interface MockTest {
  _id: string;
  title: string;
  description: string;
  duration: number;
  totalMarks: number;
  category?: string;
  stage?: string;
  questionCount?: number;
  sectionCount?: number;
  sections?: { name: string; questionCount: number; marks?: number }[];
  examId?: { name: string; slug: string; category?: string };
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface ChatConversation {
  _id: string;
  title: string;
  mode: string;
  language: string;
  messages: ChatMessage[];
}
