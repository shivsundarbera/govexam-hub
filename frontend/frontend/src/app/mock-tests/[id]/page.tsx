'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Clock } from 'lucide-react';
import { api, type Question } from '@/lib/api';
import { useAuthReady } from '@/hooks/useAuthReady';
import { PageLoader } from '@/components/PageLoader';
import { CtaButton } from '@/components/CtaButton';
import { UpgradeBanner } from '@/components/UpgradeBanner';

interface AttemptData {
  attempt: { _id: string };
  questions: Question[];
  duration: number;
  sections?: { name: string; questionCount: number }[];
}

export default function MockTestPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { ready, token } = useAuthReady();
  const [data, setData] = useState<AttemptData | null>(null);
  const [upgradeMessage, setUpgradeMessage] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!ready) return;
    if (!token) {
      router.push('/login');
      return;
    }
    api<{ data: AttemptData }>(`/mock-tests/${id}/start`, { method: 'POST', token })
      .then((r) => {
        setData(r.data);
        setTimeLeft(r.data.duration * 60);
      })
      .catch((err) => {
        const msg = err instanceof Error ? err.message : '';
        if (msg.toLowerCase().includes('upgrade') || msg.toLowerCase().includes('plan limit')) {
          setUpgradeMessage(msg);
        } else {
          router.push('/login');
        }
      });
  }, [id, token, router, ready]);

  const submitTest = useCallback(async () => {
    if (!data || submitting) return;
    setSubmitting(true);
    try {
      await api(`/mock-tests/attempts/${data.attempt._id}/submit`, { method: 'POST', token });
      router.push(`/mock-tests/report/${data.attempt._id}`);
    } catch {
      setSubmitting(false);
    }
  }, [data, token, router, submitting]);

  useEffect(() => {
    if (timeLeft <= 0 || !data) return;
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          submitTest();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft, data, submitTest]);

  const saveAnswer = (questionId: string, answer: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }));
    if (data) {
      api(`/mock-tests/attempts/${data.attempt._id}/answer`, {
        method: 'PUT',
        token,
        body: JSON.stringify({ questionId, answer, timeSpent: 0 }),
      }).catch(console.error);
    }
  };

  if (upgradeMessage) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <UpgradeBanner title="Mock test limit reached" message={upgradeMessage} />
      </div>
    );
  }

  if (!ready || !data) {
    return <PageLoader label={!ready ? 'Loading session...' : 'Starting mock test...'} />;
  }

  const question = data.questions[currentIndex];
  if (!question) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center">
        <p className="text-gray-600">No questions found in this test.</p>
      </div>
    );
  }
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-semibold">Question {currentIndex + 1} of {data.questions.length}</h1>
          {data.sections && data.sections.length > 0 && (
            <p className="text-xs text-gray-500">
              Sections: {data.sections.map((s) => `${s.name} (${s.questionCount})`).join(' · ')}
            </p>
          )}
        </div>
        <div className={`flex items-center gap-2 rounded-lg px-4 py-2 font-mono text-lg font-bold ${timeLeft < 300 ? 'bg-red-100 text-red-700 dark:bg-red-900/30' : 'bg-gray-100 dark:bg-gray-800'}`}>
          <Clock className="h-5 w-5" />
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </div>
      </div>

      <div className="card">
        <p className="text-base leading-relaxed">{question.questionText}</p>
        {question.options && (
          <div className="mt-6 space-y-3">
            {question.options.map((opt) => (
              <button
                key={opt.id}
                onClick={() => saveAnswer(question._id, opt.id)}
                className={`flex w-full items-center gap-3 rounded-lg border p-4 text-left text-sm transition ${
                  answers[question._id] === opt.id
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                    : 'border-gray-200 dark:border-gray-700'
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
      </div>

      <div className="mt-6 flex items-center justify-between">
        <CtaButton
          onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
          label="Previous"
          variant="secondary"
          disabled={currentIndex === 0}
        />
        <div className="flex flex-wrap gap-1">
          {data.questions.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentIndex(i)}
              className={`h-8 w-8 rounded text-xs font-medium ${
                i === currentIndex
                  ? 'bg-primary-600 text-white'
                  : answers[data.questions[i]._id]
                  ? 'bg-green-100 text-green-700 dark:bg-green-900/30'
                  : 'bg-gray-100 dark:bg-gray-800'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
        {currentIndex < data.questions.length - 1 ? (
          <CtaButton onClick={() => setCurrentIndex((i) => i + 1)} label="Next" />
        ) : (
          <CtaButton
            onClick={submitTest}
            label={submitting ? 'Submitting...' : 'Submit Test'}
            disabled={submitting}
          />
        )}
      </div>
    </div>
  );
}
