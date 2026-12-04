'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import { ArrowLeft, Heart } from 'lucide-react';
import { api, type Question, type Solution } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { Badge } from '@/components/Badge';
import { CtaButton } from '@/components/CtaButton';
import { UpgradeBanner } from '@/components/UpgradeBanner';

export default function QuestionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { token } = useAuthStore();
  const [question, setQuestion] = useState<Question | null>(null);
  const [solution, setSolution] = useState<Solution | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [showSolution, setShowSolution] = useState(false);
  const [favorited, setFavorited] = useState(false);

  useEffect(() => {
    if (!id) return;
    api<{ data: Question }>(`/questions/${id}`).then((r) => setQuestion(r.data)).catch(console.error);
    api<{ data: Solution }>(`/questions/${id}/solution`, { token })
      .then((r) => setSolution(r.data))
      .catch(() => setSolution(null));
  }, [id, token]);

  const toggleFavorite = async () => {
    if (!token) return;
    const res = await api<{ data: { favorited: boolean } }>(`/questions/${id}/favorite`, {
      method: 'POST',
      token,
    });
    setFavorited(res.data.favorited);
  };

  if (!question) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="card h-64 animate-pulse bg-gray-100 dark:bg-gray-800" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <Link href="/questions" className="mb-6 inline-flex items-center gap-2 text-sm text-gray-600 hover:text-primary-600 dark:text-gray-400">
        <ArrowLeft className="h-4 w-4" /> Back to PYQ Bank
      </Link>

      <div className="card">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {question.examId && <Badge>{question.examId.name}</Badge>}
          <Badge variant="difficulty" difficulty={question.difficulty}>{question.difficulty}</Badge>
          <span className="text-sm text-gray-500">Year: {question.year}</span>
        </div>

        <h1 className="text-lg font-semibold leading-relaxed">{question.questionText}</h1>

        {question.options && (
          <div className="mt-6 space-y-3">
            {question.options.map((opt) => (
              <button
                key={opt.id}
                onClick={() => setSelected(opt.id)}
                className={`flex w-full items-center gap-3 rounded-lg border p-4 text-left text-sm transition ${
                  selected === opt.id
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                    : 'border-gray-200 hover:border-gray-300 dark:border-gray-700'
                }`}
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-100 font-medium dark:bg-gray-800">
                  {opt.id.toUpperCase()}
                </span>
                {opt.text}
              </button>
            ))}
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          <CtaButton onClick={() => setShowSolution(true)} label="View Solution" />
          {token && (
            <CtaButton onClick={toggleFavorite} label={favorited ? 'Saved' : 'Save'} variant="secondary" />
          )}
          <CtaButton href={`/chat?question=${id}`} label="Ask AI" variant="secondary" />
        </div>
      </div>

      {showSolution && solution && (
        <div className="card mt-6">
          <h2 className="text-lg font-semibold text-primary-600">Detailed Solution</h2>
          {solution.locked ? (
            <>
              <div className="prose prose-sm mt-4 dark:prose-invert max-w-none blur-[2px] select-none">
                <ReactMarkdown>{solution.explanation}</ReactMarkdown>
              </div>
              <div className="mt-4">
                <UpgradeBanner
                  title="Full solution locked"
                  message={solution.upgradeMessage || 'Upgrade to Study Plus or Complete Prep for unlimited full solutions.'}
                />
              </div>
            </>
          ) : (
            <>
              <div className="prose prose-sm mt-4 dark:prose-invert max-w-none">
                <ReactMarkdown>{solution.explanation}</ReactMarkdown>
              </div>

              {solution.steps && solution.steps.length > 0 && (
                <div className="mt-6 space-y-4">
                  <h3 className="font-semibold">Step-by-Step</h3>
                  {solution.steps.map((step) => (
                    <div key={step.order} className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
                      <p className="text-sm font-medium text-primary-600">Step {step.order}: {step.title}</p>
                      <p className="mt-2 text-sm">{step.content}</p>
                      {step.formula && (
                        <code className="mt-2 block rounded bg-gray-100 p-2 text-xs dark:bg-gray-800">{step.formula}</code>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {solution.alternativeMethods && solution.alternativeMethods.length > 0 && (
                <div className="mt-6">
                  <h3 className="font-semibold">Alternative Methods</h3>
                  {solution.alternativeMethods.map((alt, i) => (
                    <div key={i} className="mt-3 rounded-lg bg-gray-50 p-4 dark:bg-gray-800/50">
                      <p className="text-sm font-medium">{alt.title}</p>
                      <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{alt.explanation}</p>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
