'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle, Calendar } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { CtaButton } from '@/components/CtaButton';
import { UpgradeBanner } from '@/components/UpgradeBanner';

interface QuizQuestion {
  _id: string;
  questionText: string;
  difficulty: string;
  options?: { id: string; text: string }[];
}

interface DailyQuiz {
  _id: string;
  title: string;
  date: string;
  duration: number;
  questionIds: QuizQuestion[];
  limited?: boolean;
  totalQuestions?: number;
  upgradeMessage?: string;
}

export default function DailyQuizPage() {
  const { token } = useAuthStore();
  const [quiz, setQuiz] = useState<DailyQuiz | null>(null);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<{ data: DailyQuiz }>('/question-bank/daily-quiz')
      .then((r) => setQuiz(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="mx-auto max-w-3xl px-4 py-12"><div className="card h-64 animate-pulse" /></div>;
  }

  if (!quiz) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center">
        <p className="text-gray-600">Daily quiz not available. Run seed script to populate questions.</p>
        <CtaButton href="/question-bank" label="Back to Question Bank" className="mt-4" />
      </div>
    );
  }

  const question = quiz.questionIds[current];

  const handleSubmit = () => setSubmitted(true);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <Link href="/question-bank" className="mb-6 inline-flex items-center gap-2 text-sm text-gray-600 hover:text-primary-600">
        <ArrowLeft className="h-4 w-4" /> Question Bank
      </Link>

      <div className="mb-6 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-primary-600">
            <Calendar className="h-4 w-4" /> {quiz.date}
          </div>
          <h1 className="text-2xl font-bold">{quiz.title}</h1>
          <p className="text-sm text-gray-500">{quiz.duration} min · {quiz.questionIds.length} questions</p>
        </div>
        {!submitted && (
          <span className="text-sm font-medium">Q {current + 1}/{quiz.questionIds.length}</span>
        )}
      </div>

      {quiz.limited && quiz.upgradeMessage && (
        <div className="mb-6">
          <UpgradeBanner compact message={quiz.upgradeMessage} />
        </div>
      )}

      {submitted ? (
        <div className="card text-center">
          <CheckCircle className="mx-auto h-16 w-16 text-green-600" />
          <h2 className="mt-4 text-xl font-bold">Quiz Complete!</h2>
          <p className="mt-2 text-gray-600">You answered {Object.keys(answers).length} of {quiz.questionIds.length} questions.</p>
          <div className="mt-6 flex justify-center gap-4">
            <CtaButton href="/questions" label="Review PYQs" />
            <CtaButton href="/chat" label="Ask AI" variant="secondary" />
          </div>
        </div>
      ) : (
        <>
          <div className="card">
            <span className="badge bg-yellow-100 text-yellow-700 capitalize">{question?.difficulty}</span>
            <p className="mt-4 text-base leading-relaxed">{question?.questionText}</p>
            {question?.options && (
              <div className="mt-6 space-y-3">
                {question.options.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setAnswers({ ...answers, [question._id]: opt.id })}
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
          <div className="mt-6 flex justify-between">
            <CtaButton
              onClick={() => setCurrent((c) => Math.max(0, c - 1))}
              label="Previous"
              variant="secondary"
              disabled={current === 0}
            />
            {current < quiz.questionIds.length - 1 ? (
              <CtaButton onClick={() => setCurrent((c) => c + 1)} label="Next" />
            ) : (
              <CtaButton onClick={handleSubmit} label="Submit Quiz" />
            )}
          </div>
        </>
      )}

      {!token && (
        <p className="mt-4 text-center text-sm text-gray-500">
          <Link href="/login" className="text-primary-600 hover:underline">Login</Link> to save progress and get AI explanations.
        </p>
      )}
    </div>
  );
}
