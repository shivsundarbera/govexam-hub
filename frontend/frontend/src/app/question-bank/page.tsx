'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Calendar,
  Crown,
  ExternalLink,
  FileText,
  Layers,
  Sparkles,
  Target,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { api } from '@/lib/api';

interface BankStats {
  totalQuestions: number;
  totalExams: number;
  totalPapers: number;
  totalMockTests: number;
  targetQuestions: number;
  byExam: Array<{ name: string; category: string; count: number }>;
  byYear: Array<{ _id: number; count: number }>;
}

interface TopicBank {
  topicName: string;
  subjectName: string;
  count: number;
  easy: number;
  medium: number;
  hard: number;
}

export default function QuestionBankPage() {
  const [stats, setStats] = useState<BankStats | null>(null);
  const [topics, setTopics] = useState<TopicBank[]>([]);

  useEffect(() => {
    api<{ data: BankStats }>('/question-bank/stats').then((r) => setStats(r.data)).catch(console.error);
    api<{ data: TopicBank[] }>('/question-bank/topics').then((r) => setTopics(r.data)).catch(console.error);
  }, []);

  const progress = stats ? Math.min(100, Math.round((stats.totalQuestions / stats.targetQuestions) * 100)) : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Question Bank</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          10,000+ searchable questions, previous year papers, daily quizzes, and official exam resources.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card">
          <BookOpen className="h-8 w-8 text-primary-600" />
          <p className="mt-3 text-3xl font-bold">{stats?.totalQuestions?.toLocaleString() ?? '—'}</p>
          <p className="text-sm text-gray-500">Published Questions</p>
          <div className="mt-3 h-2 rounded-full bg-gray-200 dark:bg-gray-700">
            <div className="h-2 rounded-full bg-primary-600" style={{ width: `${progress}%` }} />
          </div>
          <p className="mt-1 text-xs text-gray-500">Target: {stats?.targetQuestions?.toLocaleString() ?? '10,000'}+</p>
        </div>
        <div className="card">
          <Layers className="h-8 w-8 text-green-600" />
          <p className="mt-3 text-3xl font-bold">{stats?.totalExams ?? '—'}</p>
          <p className="text-sm text-gray-500">Exam Categories</p>
        </div>
        <div className="card">
          <FileText className="h-8 w-8 text-orange-600" />
          <p className="mt-3 text-3xl font-bold">{stats?.totalPapers ?? '—'}</p>
          <p className="text-sm text-gray-500">Previous Year Papers</p>
        </div>
        <div className="card">
          <Target className="h-8 w-8 text-accent-500" />
          <p className="mt-3 text-3xl font-bold">{stats?.totalMockTests ?? '—'}</p>
          <p className="text-sm text-gray-500">Full-Length Mock Tests</p>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <Link href="/questions" className="card group block">
          <BookOpen className="h-10 w-10 text-primary-600" />
          <h3 className="card-title mt-4">Browse PYQs</h3>
          <p className="small-desc mt-2 text-sm">Filter by exam, year, subject, topic, and difficulty.</p>
        </Link>
        <Link href="/daily-quiz" className="card group block">
          <Calendar className="h-10 w-10 text-green-600" />
          <h3 className="card-title mt-4">Daily Quiz</h3>
          <p className="small-desc mt-2 text-sm">10 fresh MCQs every day with instant feedback.</p>
        </Link>
        <Link href="/resources" className="card group block">
          <ExternalLink className="h-10 w-10 text-orange-600" />
          <h3 className="card-title mt-4">Official Sources</h3>
          <p className="small-desc mt-2 text-sm">SSC, UPSC, NTA, Testbook, Oliveboard, and more.</p>
        </Link>
        <Link href="/pricing" className="card group block">
          <Crown className="h-10 w-10 text-amber-500" />
          <h3 className="card-title mt-4">Membership Plans</h3>
          <p className="small-desc mt-2 text-sm">Free, Study Plus (₹299), and Complete Prep (₹599) — compare limits.</p>
        </Link>
        <Link href="/study-pdfs" className="card group block">
          <FileText className="h-10 w-10 text-indigo-600" />
          <h3 className="card-title mt-4">Premium Study PDFs</h3>
          <p className="small-desc mt-2 text-sm">SSC CGL papers &amp; MCQ sets — members only download.</p>
        </Link>
        <Link href="/chat" className="card group block">
          <Sparkles className="h-10 w-10 text-purple-600" />
          <h3 className="card-title mt-4">AI Practice Questions</h3>
          <p className="small-desc mt-2 text-sm">Generate custom quizzes and get step-by-step explanations.</p>
        </Link>
        <Link href="/questions/favorites" className="card group block">
          <Zap className="h-10 w-10 text-yellow-600" />
          <h3 className="card-title mt-4">Bookmark & Revision</h3>
          <p className="small-desc mt-2 text-sm">Save questions for quick revision before exams.</p>
        </Link>
        <Link href="/mock-tests" className="card group block">
          <TrendingUp className="h-10 w-10 text-accent-500" />
          <h3 className="card-title mt-4">Mock Tests & Analytics</h3>
          <p className="small-desc mt-2 text-sm">Timed tests with score analysis and rank prediction.</p>
        </Link>
      </div>

      {stats?.byExam && stats.byExam.length > 0 && (
        <div className="card mt-8">
          <h2 className="font-semibold">Questions by Exam</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {stats.byExam.map((e) => (
              <div key={e.name} className="flex items-center justify-between rounded-lg border border-gray-200 p-3 dark:border-gray-700">
                <span className="text-sm font-medium">{e.name}</span>
                <span className="badge bg-primary-100 text-primary-700 dark:bg-primary-900/30">{e.count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {topics.length > 0 && (
        <div className="card mt-8">
          <h2 className="font-semibold">Topic-wise Question Bank</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-left dark:border-gray-700">
                  <th className="pb-3 pr-4">Subject</th>
                  <th className="pb-3 pr-4">Topic</th>
                  <th className="pb-3 pr-4">Total</th>
                  <th className="pb-3 pr-4">Easy</th>
                  <th className="pb-3 pr-4">Medium</th>
                  <th className="pb-3">Hard</th>
                </tr>
              </thead>
              <tbody>
                {topics.map((t, i) => (
                  <tr key={i} className="border-b border-gray-100 dark:border-gray-800">
                    <td className="py-3 pr-4">{t.subjectName}</td>
                    <td className="py-3 pr-4">{t.topicName}</td>
                    <td className="py-3 pr-4 font-medium">{t.count}</td>
                    <td className="py-3 pr-4 text-green-600">{t.easy}</td>
                    <td className="py-3 pr-4 text-yellow-600">{t.medium}</td>
                    <td className="py-3 text-red-600">{t.hard}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
