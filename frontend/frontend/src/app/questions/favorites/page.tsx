'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Heart, ArrowLeft } from 'lucide-react';
import { api, type Question } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { QuestionCard } from '@/components/QuestionCard';
import { CtaButton } from '@/components/CtaButton';

export default function FavoritesPage() {
  const router = useRouter();
  const { token } = useAuthStore();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      router.push('/login');
      return;
    }
    api<{ data: Question[] }>('/questions/favorites', { token })
      .then((r) => setQuestions(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [token, router]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Link href="/dashboard" className="mb-6 inline-flex items-center gap-2 text-sm text-gray-600 hover:text-primary-600 dark:text-gray-400">
        <ArrowLeft className="h-4 w-4" /> Back to Dashboard
      </Link>

      <div className="mb-8 flex items-center gap-3">
        <Heart className="h-8 w-8 text-red-500" />
        <div>
          <h1 className="text-3xl font-bold">Saved Questions</h1>
          <p className="text-gray-600 dark:text-gray-400">Your favorite PYQs for quick revision.</p>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="card h-32 animate-pulse bg-gray-100 dark:bg-gray-800" />
          ))}
        </div>
      ) : questions.length === 0 ? (
        <div className="card py-12 text-center">
          <Heart className="mx-auto h-12 w-12 text-gray-400" />
          <p className="mt-4 text-gray-600">No saved questions yet.</p>
          <CtaButton href="/questions" label="Browse PYQ Bank" className="mt-4" />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {questions.map((q) => (
            <QuestionCard key={q._id} question={q} />
          ))}
        </div>
      )}
    </div>
  );
}
