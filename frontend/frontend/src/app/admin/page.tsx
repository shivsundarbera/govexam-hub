'use client';

import { useEffect, useState } from 'react';
import { Users, BookOpen, ClipboardCheck, BarChart3, FileUp } from 'lucide-react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { CtaButton } from '@/components/CtaButton';
import { useAuthStore } from '@/lib/store';

interface AdminStats {
  users: number;
  questions: number;
  testsSubmitted: number;
  totalAttempts: number;
  papers: number;
}

export default function AdminOverviewPage() {
  const { token } = useAuthStore();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [syncMsg, setSyncMsg] = useState('');
  const [syncing, setSyncing] = useState(false);

  const runSync = async () => {
    if (!token) return;
    setSyncing(true);
    setSyncMsg('');
    try {
      const res = await api<{ data: Array<{ source: string; status: string }> }>('/question-bank/sync', {
        method: 'POST',
        token,
        body: JSON.stringify({}),
      });
      setSyncMsg(`Sync done: ${res.data.map((r) => `${r.source} (${r.status})`).join(', ')}`);
    } catch (err) {
      setSyncMsg(err instanceof Error ? err.message : 'Sync failed');
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    if (!token) return;
    api<{ data: AdminStats }>('/admin/analytics/overview', { token })
      .then((r) => setStats(r.data))
      .catch(console.error);
  }, [token]);

  const cards = [
    { icon: Users, value: stats?.users, label: 'Total Users', href: '/admin/users', color: 'text-primary-600' },
    { icon: BookOpen, value: stats?.questions, label: 'Questions', href: '/admin/questions', color: 'text-green-600' },
    { icon: FileUp, value: stats?.papers, label: 'PDF Papers', href: '/admin/papers', color: 'text-orange-600' },
    { icon: ClipboardCheck, value: stats?.testsSubmitted, label: 'Tests Submitted', href: '/admin/mock-tests', color: 'text-accent-500' },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold">Overview</h1>
      <p className="mt-2 text-gray-600 dark:text-gray-400">Platform analytics and quick navigation.</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ icon: Icon, value, label, href, color }) => (
          <Link key={label} href={href} className="card block">
            <Icon className={`h-8 w-8 ${color}`} />
            <p className="card-title mt-3 text-2xl">{value ?? '—'}</p>
            <p className="small-desc text-sm">{label}</p>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="card">
          <h2 className="font-semibold">Quick Actions</h2>
          <div className="mt-4 grid gap-2">
            <CtaButton href="/admin/exams" label="Add New Exam" variant="secondary" size="sm" className="justify-start" />
            <CtaButton href="/admin/questions" label="Create Question" variant="secondary" size="sm" className="justify-start" />
            <CtaButton href="/question-bank" label="Question Bank Hub" variant="secondary" size="sm" className="justify-start" />
            <CtaButton href="/admin/papers" label="Upload PDF Paper" variant="secondary" size="sm" className="justify-start" />
            <CtaButton href="/admin/mock-tests" label="Create Mock Test" variant="secondary" size="sm" className="justify-start" />
          </div>
        </div>
        <div className="card">
          <h2 className="font-semibold flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-purple-600" />
            Activity & Auto-Sync
          </h2>
          <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">
            Total test attempts: <strong>{stats?.totalAttempts ?? '—'}</strong>
          </p>
          <p className="mt-2 text-xs text-gray-500">
            Sync official sources (UPSC, SSC, NTA) to discover new PDF papers automatically.
          </p>
          <CtaButton onClick={runSync} label={syncing ? 'Syncing...' : 'Sync Official Sources'} disabled={syncing} className="mt-4" />
          {syncMsg && <p className="mt-3 text-sm text-green-600">{syncMsg}</p>}
        </div>
      </div>
    </div>
  );
}
