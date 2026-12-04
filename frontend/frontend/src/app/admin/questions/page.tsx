'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2, CheckCircle } from 'lucide-react';
import { api, type Exam } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { CtaButton } from '@/components/CtaButton';
import type { Subject } from '@/lib/adminApi';

interface AdminQ {
  _id: string;
  questionText: string;
  year: number;
  difficulty: string;
  isPublished: boolean;
  examId?: { name: string };
  subjectId?: { name: string; _id?: string };
}

export default function AdminQuestionsPage() {
  const { token } = useAuthStore();
  const [questions, setQuestions] = useState<AdminQ[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [message, setMessage] = useState('');
  const [filter, setFilter] = useState('all');

  const [form, setForm] = useState({
    examId: '',
    subjectId: '',
    year: new Date().getFullYear(),
    questionText: '',
    difficulty: 'medium',
    options: [
      { id: 'a', text: '', isCorrect: true },
      { id: 'b', text: '', isCorrect: false },
      { id: 'c', text: '', isCorrect: false },
      { id: 'd', text: '', isCorrect: false },
    ],
    correctAnswer: 'a',
    explanation: '',
  });

  const loadQuestions = () => {
    if (!token) return;
    const q = filter === 'draft' ? '?published=false' : '';
    api<{ data: AdminQ[] }>(`/admin/questions${q}`, { token }).then((r) => setQuestions(r.data)).catch(console.error);
  };

  useEffect(() => {
    api<{ data: Exam[] }>('/exams').then((r) => setExams(r.data)).catch(console.error);
  }, []);

  useEffect(() => {
    loadQuestions();
  }, [token, filter]);

  useEffect(() => {
    if (!form.examId) return;
    api<{ data: Subject[] }>(`/exams/${form.examId}/subjects`).then((r) => setSubjects(r.data)).catch(console.error);
  }, [form.examId]);

  const createQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      const res = await api<{ data: { _id: string } }>('/admin/questions', {
        method: 'POST',
        token,
        body: JSON.stringify({
          examId: form.examId,
          subjectId: form.subjectId,
          year: form.year,
          questionText: form.questionText,
          difficulty: form.difficulty,
          questionType: 'mcq',
          options: form.options,
          correctAnswer: form.correctAnswer,
          isPublished: true,
        }),
      });

      if (form.explanation.trim()) {
        await api('/admin/solutions', {
          method: 'POST',
          token,
          body: JSON.stringify({
            questionId: res.data._id,
            explanation: form.explanation,
            steps: [{ order: 1, title: 'Solution', content: form.explanation }],
          }),
        });
      }

      setMessage('Question created');
      setForm({ ...form, questionText: '', explanation: '', options: form.options.map((o) => ({ ...o, text: '' })) });
      loadQuestions();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Failed');
    }
  };

  const deleteQuestion = async (id: string) => {
    if (!token || !confirm('Delete question?')) return;
    await api(`/admin/questions/${id}`, { method: 'DELETE', token });
    loadQuestions();
  };

  const publishDrafts = async () => {
    if (!token) return;
    const draftIds = questions.filter((q) => !q.isPublished).map((q) => q._id);
    if (!draftIds.length) return;
    await api('/admin/questions/publish', {
      method: 'POST',
      token,
      body: JSON.stringify({ ids: draftIds }),
    });
    setMessage(`Published ${draftIds.length} questions`);
    loadQuestions();
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Questions</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">Create and manage PYQ content.</p>
        </div>
        <div className="flex gap-2">
          <select className="input w-auto" value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="all">All</option>
            <option value="draft">Drafts (PDF import)</option>
          </select>
          {filter === 'draft' && (
            <CtaButton onClick={publishDrafts} label="Publish All Drafts" size="sm" />
          )}
        </div>
      </div>

      {message && <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-green-900/20">{message}</p>}

      <form onSubmit={createQuestion} className="card mt-8 space-y-4">
        <h2 className="font-semibold flex items-center gap-2"><Plus className="h-4 w-4" /> Create Question</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <select className="input" value={form.examId} onChange={(e) => setForm({ ...form, examId: e.target.value })} required>
            <option value="">Select Exam</option>
            {exams.map((e) => <option key={e._id} value={e._id}>{e.name}</option>)}
          </select>
          <select className="input" value={form.subjectId} onChange={(e) => setForm({ ...form, subjectId: e.target.value })} required>
            <option value="">Select Subject</option>
            {subjects.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
          </select>
          <input type="number" className="input" placeholder="Year" value={form.year} onChange={(e) => setForm({ ...form, year: parseInt(e.target.value) })} required />
          <select className="input" value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })}>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>
        <textarea className="input" rows={3} placeholder="Question text" value={form.questionText} onChange={(e) => setForm({ ...form, questionText: e.target.value })} required />
        <div className="grid gap-2 sm:grid-cols-2">
          {form.options.map((opt, i) => (
            <input
              key={opt.id}
              className="input"
              placeholder={`Option ${opt.id.toUpperCase()}`}
              value={opt.text}
              onChange={(e) => {
                const options = [...form.options];
                options[i] = { ...opt, text: e.target.value };
                setForm({ ...form, options });
              }}
              required
            />
          ))}
        </div>
        <select className="input w-auto" value={form.correctAnswer} onChange={(e) => setForm({ ...form, correctAnswer: e.target.value })}>
          {form.options.map((o) => <option key={o.id} value={o.id}>Correct: {o.id.toUpperCase()}</option>)}
        </select>
        <textarea className="input" rows={3} placeholder="Solution explanation (optional)" value={form.explanation} onChange={(e) => setForm({ ...form, explanation: e.target.value })} />
        <CtaButton type="submit" label="Create Question" />
      </form>

      <div className="card mt-8">
        <h2 className="font-semibold">Question List ({questions.length})</h2>
        <div className="mt-4 space-y-3">
          {questions.map((q) => (
            <div key={q._id} className="flex items-start justify-between gap-4 rounded-lg border border-gray-200 p-4 dark:border-gray-700">
              <div>
                <div className="flex flex-wrap gap-2 text-xs">
                  {q.examId && <span className="badge bg-primary-100 text-primary-700">{q.examId.name}</span>}
                  <span className="badge bg-gray-100 text-gray-600">{q.year}</span>
                  {!q.isPublished && <span className="badge bg-orange-100 text-orange-700">Draft</span>}
                </div>
                <p className="mt-2 text-sm line-clamp-2">{q.questionText}</p>
              </div>
              <button onClick={() => deleteQuestion(q._id)} className="shrink-0 text-red-500">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
