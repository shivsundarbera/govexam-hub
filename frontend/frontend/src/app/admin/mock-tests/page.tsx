'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { api, type Exam } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { CtaButton } from '@/components/CtaButton';

interface AdminMockTest {
  _id: string;
  title: string;
  description: string;
  duration: number;
  totalMarks: number;
  isPublished: boolean;
  questionIds: string[];
  examId?: { name: string; _id: string };
}

export default function AdminMockTestsPage() {
  const { token } = useAuthStore();
  const [tests, setTests] = useState<AdminMockTest[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [message, setMessage] = useState('');
  const [form, setForm] = useState({
    title: '',
    examId: '',
    description: '',
    duration: 120,
    totalMarks: 100,
    negativeMarking: 0.33,
    questionIds: '',
    isPublished: true,
  });

  const load = () => {
    if (!token) return;
    api<{ data: AdminMockTest[] }>('/admin/mock-tests', { token }).then((r) => setTests(r.data)).catch(console.error);
  };

  useEffect(() => {
    api<{ data: Exam[] }>('/exams').then((r) => setExams(r.data)).catch(console.error);
    load();
  }, [token]);

  const createTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      await api('/admin/mock-tests', {
        method: 'POST',
        token,
        body: JSON.stringify({
          ...form,
          questionIds: form.questionIds.split(',').map((id) => id.trim()).filter(Boolean),
        }),
      });
      setMessage('Mock test created');
      setForm({ ...form, title: '', description: '', questionIds: '' });
      load();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Failed');
    }
  };

  const togglePublish = async (test: AdminMockTest) => {
    if (!token) return;
    await api(`/admin/mock-tests/${test._id}`, {
      method: 'PUT',
      token,
      body: JSON.stringify({ isPublished: !test.isPublished }),
    });
    load();
  };

  const deleteTest = async (id: string) => {
    if (!token || !confirm('Delete mock test?')) return;
    await api(`/admin/mock-tests/${id}`, { method: 'DELETE', token });
    load();
  };

  return (
    <div>
      <h1 className="text-2xl font-bold">Mock Tests</h1>
      <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">Create and publish timed test series.</p>
      {message && <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-green-900/20">{message}</p>}

      <form onSubmit={createTest} className="card mt-8 space-y-4">
        <h2 className="font-semibold flex items-center gap-2"><Plus className="h-4 w-4" /> Create Mock Test</h2>
        <input className="input" placeholder="Test title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        <select className="input" value={form.examId} onChange={(e) => setForm({ ...form, examId: e.target.value })} required>
          <option value="">Select Exam</option>
          {exams.map((e) => <option key={e._id} value={e._id}>{e.name}</option>)}
        </select>
        <textarea className="input" rows={2} placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <div className="grid gap-4 sm:grid-cols-3">
          <input type="number" className="input" placeholder="Duration (min)" value={form.duration} onChange={(e) => setForm({ ...form, duration: parseInt(e.target.value) })} />
          <input type="number" className="input" placeholder="Total marks" value={form.totalMarks} onChange={(e) => setForm({ ...form, totalMarks: parseInt(e.target.value) })} />
          <input type="number" step="0.01" className="input" placeholder="Negative marking" value={form.negativeMarking} onChange={(e) => setForm({ ...form, negativeMarking: parseFloat(e.target.value) })} />
        </div>
        <input className="input" placeholder="Question IDs (comma-separated MongoDB IDs)" value={form.questionIds} onChange={(e) => setForm({ ...form, questionIds: e.target.value })} required />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm({ ...form, isPublished: e.target.checked })} />
          Publish immediately
        </label>
        <CtaButton type="submit" label="Create Mock Test" />
      </form>

      <div className="card mt-8">
        <h2 className="font-semibold">Existing Tests</h2>
        <div className="mt-4 space-y-3">
          {tests.map((t) => (
            <div key={t._id} className="flex items-center justify-between rounded-lg border border-gray-200 p-4 dark:border-gray-700">
              <div>
                <p className="font-medium">{t.title}</p>
                <p className="text-xs text-gray-500">{t.examId?.name} · {t.duration} min · {t.questionIds?.length || 0} questions</p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => togglePublish(t)} className={`badge ${t.isPublished ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                  {t.isPublished ? 'Published' : 'Draft'}
                </button>
                <button onClick={() => deleteTest(t._id)} className="text-red-500"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
