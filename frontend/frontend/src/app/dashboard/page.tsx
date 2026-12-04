'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { BookOpen, ClipboardList, Flame, TrendingUp, Heart } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuthReady } from '@/hooks/useAuthReady';
import { useMembership } from '@/hooks/useMembership';
import { PageLoader } from '@/components/PageLoader';
import { CtaButton } from '@/components/CtaButton';

interface DashboardData {
  progress: {
    questionsAttempted: number;
    testsCompleted: number;
    studyStreak: number;
    questionsCorrect?: number;
  };
  recentTests: Array<{
    _id: string;
    score: number;
    accuracy: number;
    submittedAt: string;
    mockTestId: { title: string };
  }>;
}

export default function DashboardPage() {
  const router = useRouter();
  const { ready, user, token } = useAuthReady();
  const { membership, isPremium } = useMembership();
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    if (!ready) return;
    if (!token) {
      router.push('/login');
      return;
    }
    api<{ data: DashboardData }>('/dashboard/stats', { token })
      .then((r) => setData(r.data))
      .catch(console.error);
  }, [token, router, ready]);

  if (!ready) return <PageLoader label="Loading dashboard..." />;
  if (!user) return <PageLoader label="Redirecting to login..." />;

  const accuracy = data?.progress?.questionsAttempted
    ? Math.round(((data.progress.questionsCorrect || 0) / data.progress.questionsAttempted) * 100)
    : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Welcome, {user.name}!</h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">Track your progress and keep improving.</p>
        </div>
        <div className="card min-w-[240px]">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Membership</p>
          <p className="mt-1 text-lg font-bold">{membership?.planName || 'Free'}</p>
          {!isPremium ? (
            <CtaButton href="/pricing" label="Upgrade Plan" className="mt-3 w-full justify-center text-sm" />
          ) : membership?.expiresAt ? (
            <p className="mt-2 text-xs text-gray-500">Valid until {new Date(membership.expiresAt).toLocaleDateString()}</p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card">
          <BookOpen className="h-8 w-8 text-primary-600" />
          <p className="mt-3 text-2xl font-bold">{data?.progress.questionsAttempted || 0}</p>
          <p className="text-sm text-gray-500">Questions Attempted</p>
        </div>
        <div className="card">
          <ClipboardList className="h-8 w-8 text-green-600" />
          <p className="mt-3 text-2xl font-bold">{data?.progress.testsCompleted || 0}</p>
          <p className="text-sm text-gray-500">Tests Completed</p>
        </div>
        <div className="card">
          <TrendingUp className="h-8 w-8 text-accent-500" />
          <p className="mt-3 text-2xl font-bold">{accuracy}%</p>
          <p className="text-sm text-gray-500">Overall Accuracy</p>
        </div>
        <div className="card">
          <Flame className="h-8 w-8 text-orange-500" />
          <p className="mt-3 text-2xl font-bold">{data?.progress.studyStreak || 0}</p>
          <p className="text-sm text-gray-500">Day Streak</p>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="card">
          <h2 className="font-semibold">Recent Test Results</h2>
          {data?.recentTests?.length ? (
            <div className="mt-4 space-y-3">
              {data.recentTests.map((test) => (
                <div key={test._id} className="flex items-center justify-between rounded-lg border border-gray-200 p-3 dark:border-gray-700">
                  <div>
                    <p className="text-sm font-medium">{test.mockTestId?.title}</p>
                    <p className="text-xs text-gray-500">{new Date(test.submittedAt).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-primary-600">{test.score}</p>
                    <p className="text-xs text-gray-500">{test.accuracy}% accuracy</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-gray-500">No tests taken yet. <Link href="/mock-tests" className="text-primary-600">Take a mock test</Link></p>
          )}
        </div>

        <div className="card">
          <h2 className="font-semibold">Quick Actions</h2>
          <div className="mt-4 grid gap-3">
            <Link href="/questions" className="flex items-center gap-3 rounded-lg border border-gray-200 p-4 transition hover:border-primary-300 dark:border-gray-700">
              <BookOpen className="h-5 w-5 text-primary-600" />
              <span className="text-sm font-medium">Practice PYQs</span>
            </Link>
            <Link href="/mock-tests" className="flex items-center gap-3 rounded-lg border border-gray-200 p-4 transition hover:border-primary-300 dark:border-gray-700">
              <ClipboardList className="h-5 w-5 text-green-600" />
              <span className="text-sm font-medium">Take Mock Test</span>
            </Link>
            <Link href="/questions/favorites" className="flex items-center gap-3 rounded-lg border border-gray-200 p-4 transition hover:border-primary-300 dark:border-gray-700">
              <Heart className="h-5 w-5 text-red-500" />
              <span className="text-sm font-medium">Saved Questions</span>
            </Link>
            <Link href="/chat" className="flex items-center gap-3 rounded-lg border border-gray-200 p-4 transition hover:border-primary-300 dark:border-gray-700">
              <TrendingUp className="h-5 w-5 text-accent-500" />
              <span className="text-sm font-medium">Get AI Study Plan</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
