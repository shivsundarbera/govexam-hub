'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ClipboardList, Clock } from 'lucide-react';
import { api, type MockTest } from '@/lib/api';
import { formatDuration } from '@/lib/utils';
import { CtaButton } from '@/components/CtaButton';

export function ExamSeriesBlock({ compact = false }: { compact?: boolean }) {
  const [parts, setParts] = useState<MockTest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<{ data: MockTest[] }>('/mock-tests')
      .then((r) => {
        const series = r.data
          .filter((t) => /^Part \d:/i.test(t.title))
          .sort((a, b) => a.title.localeCompare(b.title, undefined, { numeric: true }));
        setParts(series);
      })
      .catch(() => setParts([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className={compact ? 'grid gap-4 sm:grid-cols-2' : 'grid gap-4 sm:grid-cols-2 lg:grid-cols-4'}>
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="card h-36 animate-pulse card-plain" />
        ))}
      </div>
    );
  }

  if (parts.length === 0) {
    return (
      <div className="card card-plain text-center">
        <p className="text-sm text-gray-500">
          Exam series not loaded. Run{' '}
          <code className="rounded bg-gray-100 px-1 dark:bg-gray-800">npm run seed:exam-series</code> in backend.
        </p>
        <CtaButton href="/mock-tests" label="All Mock Tests" className="mt-4" />
      </div>
    );
  }

  return (
    <div className={compact ? 'grid gap-4 sm:grid-cols-2' : 'grid gap-4 sm:grid-cols-2 lg:grid-cols-4'}>
      {parts.map((test, i) => (
        <div key={test._id} className="card flex flex-col">
          <span className="badge w-fit bg-accent-500/20 text-accent-400">Part {i + 1}</span>
          <h3 className="card-title mt-3 text-base leading-snug">{test.title.replace(/^Part \d:\s*/i, '')}</h3>
          <p className="small-desc mt-2 flex-1 text-xs">{test.description}</p>
          <div className="mt-3 flex items-center gap-3 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" /> {formatDuration(test.duration)}
            </span>
            <span className="font-semibold text-primary-400">{test.questionCount ?? 50} MCQs</span>
          </div>
          <CtaButton href={`/mock-tests/${test._id}`} label="Start Part" fullWidth className="mt-4 text-sm" />
        </div>
      ))}
      {!compact && (
        <div className="card card-plain flex flex-col items-center justify-center text-center sm:col-span-2 lg:col-span-4">
          <ClipboardList className="h-8 w-8 text-primary-500" />
          <p className="mt-2 text-sm text-gray-400">200 MCQs total · 4 sectional tests · UPSC / SSC / Banking</p>
          <Link href="/mock-tests" className="mt-3 text-sm font-medium text-primary-400 hover:underline">
            View all mock tests →
          </Link>
        </div>
      )}
    </div>
  );
}
