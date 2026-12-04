'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Trophy, Target, TrendingUp, ArrowLeft } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { CtaButton } from '@/components/CtaButton';

interface Report {
  score: number;
  accuracy: number;
  rank: number;
  percentile: number;
  mockTestId: { title: string; totalMarks: number; duration: number };
  analysis: { weakAreas: string[] };
}

export default function TestReportPage() {
  const { attemptId } = useParams<{ attemptId: string }>();
  const { token } = useAuthStore();
  const [report, setReport] = useState<Report | null>(null);

  useEffect(() => {
    if (!token || !attemptId) return;
    api<{ data: Report }>(`/mock-tests/attempts/${attemptId}/report`, { token })
      .then((r) => setReport(r.data))
      .catch(console.error);
  }, [token, attemptId]);

  if (!report) {
    return <div className="mx-auto max-w-3xl px-4 py-12"><div className="card h-64 animate-pulse" /></div>;
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <Link href="/mock-tests" className="mb-6 inline-flex items-center gap-2 text-sm text-gray-600 hover:text-primary-600">
        <ArrowLeft className="h-4 w-4" /> Back to Mock Tests
      </Link>

      <div className="card text-center">
        <Trophy className="mx-auto h-16 w-16 text-accent-500" />
        <h1 className="mt-4 text-2xl font-bold">Test Completed!</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">{report.mockTestId.title}</p>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card text-center">
          <Target className="mx-auto h-8 w-8 text-primary-600" />
          <p className="mt-2 text-3xl font-bold">{report.score}</p>
          <p className="text-sm text-gray-500">Score / {report.mockTestId.totalMarks}</p>
        </div>
        <div className="card text-center">
          <TrendingUp className="mx-auto h-8 w-8 text-green-600" />
          <p className="mt-2 text-3xl font-bold">{report.accuracy}%</p>
          <p className="text-sm text-gray-500">Accuracy</p>
        </div>
        <div className="card text-center">
          <p className="mt-2 text-3xl font-bold">#{report.rank}</p>
          <p className="text-sm text-gray-500">Predicted Rank</p>
        </div>
        <div className="card text-center">
          <p className="mt-2 text-3xl font-bold">{report.percentile}%</p>
          <p className="text-sm text-gray-500">Percentile</p>
        </div>
      </div>

      {report.analysis?.weakAreas?.length > 0 && (
        <div className="card mt-6">
          <h2 className="font-semibold">Areas to Improve</h2>
          <ul className="mt-3 list-inside list-disc text-sm text-gray-600 dark:text-gray-400">
            {report.analysis.weakAreas.map((area, i) => (
              <li key={i}>Topic ID: {area} — practice more PYQs</li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6 flex gap-4 justify-center">
        <CtaButton href="/chat" label="Get AI Study Plan" />
        <CtaButton href="/mock-tests" label="Take Another Test" variant="secondary" />
      </div>
    </div>
  );
}
