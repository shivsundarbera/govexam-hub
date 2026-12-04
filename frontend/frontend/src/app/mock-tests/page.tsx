'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Clock, FileText, Filter } from 'lucide-react';
import { api, type MockTest } from '@/lib/api';
import { formatDuration } from '@/lib/utils';
import { CtaButton } from '@/components/CtaButton';
import { ExamSeriesBlock } from '@/components/ExamSeriesBlock';

const STAGES = [
  { id: '', label: 'All Stages' },
  { id: 'prelims', label: 'Prelims' },
  { id: 'mains', label: 'Mains' },
  { id: 'tier-1', label: 'Tier I' },
  { id: 'tier-2', label: 'Tier II' },
  { id: 'full-mock', label: 'Full Mock' },
  { id: 'sectional', label: 'Sectional' },
];

const CATEGORIES = [
  { id: '', label: 'All Categories' },
  { id: 'mixed', label: 'Mixed' },
  { id: 'upsc', label: 'UPSC' },
  { id: 'ssc', label: 'SSC' },
  { id: 'banking', label: 'Banking' },
  { id: 'railway', label: 'Railway' },
  { id: 'defence', label: 'Defence' },
  { id: 'teaching', label: 'Teaching' },
];

const STAGE_COLORS: Record<string, string> = {
  prelims: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30',
  mains: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30',
  'tier-1': 'bg-green-100 text-green-700 dark:bg-green-900/30',
  'tier-2': 'bg-teal-100 text-teal-700 dark:bg-teal-900/30',
  'full-mock': 'bg-orange-100 text-orange-700 dark:bg-orange-900/30',
  sectional: 'bg-pink-100 text-pink-700 dark:bg-pink-900/30',
  mixed: 'bg-violet-100 text-violet-700 dark:bg-violet-900/30',
};

export default function MockTestsPage() {
  const [tests, setTests] = useState<MockTest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [category, setCategory] = useState('');
  const [stage, setStage] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    if (stage) params.set('stage', stage);
    const q = params.toString() ? `?${params.toString()}` : '';

    api<{ data: MockTest[] }>(`/mock-tests${q}`)
      .then((r) => setTests(r.data))
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load mock tests. Is the backend running?'))
      .finally(() => setLoading(false));
  }, [category, stage]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Mock Tests</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Full-length tests with 50–100 MCQs, sectional stages, and category-wise filters.
          <Link href="/pricing" className="ml-1 text-primary-600 hover:underline">Free plan: 1 test/month</Link>
        </p>
      </div>

      <div className="card mb-8 border-2 border-primary-500/30 bg-primary-950/20 p-6">
        <h2 className="text-xl font-bold">200 MCQ Exam Series</h2>
        <p className="mt-1 text-sm text-gray-400">
          Start with Part 1–4 below, or scroll for full-length mocks (UPSC, SSC, Banking, Railway, and more).
        </p>
        <div className="mt-6">
          <ExamSeriesBlock compact />
        </div>
      </div>

      <h2 className="mb-4 text-lg font-semibold">All Mock Tests</h2>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Filter className="h-5 w-5 text-gray-500" />
        <select className="input w-auto" value={category} onChange={(e) => setCategory(e.target.value)}>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>{c.label}</option>
          ))}
        </select>
        <select className="input w-auto" value={stage} onChange={(e) => setStage(e.target.value)}>
          {STAGES.map((s) => (
            <option key={s.id} value={s.id}>{s.label}</option>
          ))}
        </select>
      </div>

      {error ? (
        <div className="card py-12 text-center">
          <p className="text-red-600">{error}</p>
          <p className="mt-2 text-sm text-gray-500">Start the backend: cd backend && npm run dev</p>
        </div>
      ) : loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card h-56 animate-pulse bg-gray-100 dark:bg-gray-800" />
          ))}
        </div>
      ) : tests.length === 0 ? (
        <div className="card py-12 text-center">
          <FileText className="mx-auto h-12 w-12 text-gray-400" />
          <p className="mt-4 text-gray-600">No mock tests match your filters.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tests.map((test) => (
            <div key={test._id} className="card flex flex-col">
              <div className="mb-3 flex flex-wrap gap-2">
                {test.category && (
                  <span className="badge bg-primary-100 text-primary-700 uppercase dark:bg-primary-900/30">
                    {test.category}
                  </span>
                )}
                {test.stage && (
                  <span className={`badge capitalize ${STAGE_COLORS[test.stage] || 'bg-gray-100'}`}>
                    {test.stage.replace('-', ' ')}
                  </span>
                )}
              </div>
              <h3 className="font-semibold">{test.title}</h3>
              <p className="mt-2 flex-1 text-sm text-gray-600 dark:text-gray-400">{test.description}</p>

              {test.sections && test.sections.length > 0 && (
                <ul className="mt-3 space-y-1 text-xs text-gray-500">
                  {test.sections.map((sec) => (
                    <li key={sec.name} className="flex justify-between">
                      <span>{sec.name}</span>
                      <span>{sec.questionCount} Q</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-gray-500">
                <span className="flex items-center gap-1">
                  <Clock className="h-4 w-4" /> {formatDuration(test.duration)}
                </span>
                <span className="font-semibold text-primary-600">{test.questionCount ?? test.totalMarks} MCQs</span>
              </div>
              <CtaButton href={`/mock-tests/${test._id}`} label="Start Test" fullWidth className="mt-4" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
