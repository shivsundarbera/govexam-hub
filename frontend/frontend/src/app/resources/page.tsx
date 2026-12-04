'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ExternalLink, Shield, Globe, BookMarked, FileDown } from 'lucide-react';
import { api } from '@/lib/api';

interface Resource {
  _id: string;
  title: string;
  url: string;
  category: string;
  description: string;
  isOfficial: boolean;
  examCategories: string[];
  lastSyncedAt?: string;
}

const CATEGORY_META: Record<string, { label: string; icon: typeof Globe }> = {
  mock_test_platform: { label: 'Mock Test Platforms', icon: Globe },
  official: { label: 'Official Government Websites', icon: Shield },
  question_bank: { label: 'Question Banks', icon: BookMarked },
  previous_papers: { label: 'Previous Year Papers', icon: FileDown },
};

export default function ResourcesPage() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    const q = filter ? `?category=${filter}` : '';
    api<{ data: Resource[] }>(`/question-bank/resources${q}`)
      .then((r) => setResources(r.data))
      .catch(console.error);
  }, [filter]);

  const grouped = resources.reduce<Record<string, Resource[]>>((acc, r) => {
    if (!acc[r.category]) acc[r.category] = [];
    acc[r.category].push(r);
    return acc;
  }, {});

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Link href="/question-bank" className="mb-6 inline-flex items-center gap-2 text-sm text-gray-600 hover:text-primary-600">
        <ArrowLeft className="h-4 w-4" /> Question Bank
      </Link>

      <h1 className="text-3xl font-bold">Official Sources & Platforms</h1>
      <p className="mt-2 text-gray-600 dark:text-gray-400">
        Curated links to government exam websites and trusted preparation platforms. Auto-sync enabled for official sources.
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        <button onClick={() => setFilter('')} className={`rounded-full px-4 py-1.5 text-sm font-medium ${!filter ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-800'}`}>
          All
        </button>
        {Object.entries(CATEGORY_META).map(([key, { label }]) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium ${filter === key ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-800'}`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-8 space-y-10">
        {Object.entries(grouped).map(([category, items]) => {
          const meta = CATEGORY_META[category] || { label: category, icon: Globe };
          const Icon = meta.icon;
          return (
            <section key={category}>
              <h2 className="flex items-center gap-2 text-xl font-semibold">
                <Icon className="h-5 w-5 text-primary-600" />
                {meta.label}
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((r) => (
                  <a
                    key={r._id}
                    href={r.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="card group block"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="card-title text-base">{r.title}</h3>
                      <ExternalLink className="h-4 w-4 shrink-0 text-gray-400" />
                    </div>
                    <p className="small-desc mt-2 line-clamp-2 text-sm">{r.description}</p>
                    <div className="mt-3 flex flex-wrap gap-1">
                      {r.isOfficial && (
                        <span className="badge bg-green-100 text-green-700 dark:bg-green-900/30">Official</span>
                      )}
                      {r.examCategories?.slice(0, 3).map((c) => (
                        <span key={c} className="badge bg-gray-100 text-gray-600 uppercase dark:bg-gray-800">{c}</span>
                      ))}
                    </div>
                    {r.lastSyncedAt && (
                      <p className="mt-2 text-xs text-gray-500">Last synced: {new Date(r.lastSyncedAt).toLocaleDateString()}</p>
                    )}
                  </a>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
