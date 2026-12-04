'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { api, type Exam } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { CtaButton } from '@/components/CtaButton';
import type { Subject, Topic } from '@/lib/adminApi';

const CATEGORIES = ['upsc', 'ssc', 'banking', 'railway', 'state_psc', 'other'];

export default function AdminExamsPage() {
  const { token } = useAuthStore();
  const [exams, setExams] = useState<Exam[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [selectedExam, setSelectedExam] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [message, setMessage] = useState('');

  const [examForm, setExamForm] = useState({ name: '', slug: '', category: 'upsc', description: '' });
  const [subjectForm, setSubjectForm] = useState({ name: '', slug: '' });
  const [topicForm, setTopicForm] = useState({ name: '', slug: '' });

  const loadExams = () => {
    api<{ data: Exam[] }>('/exams').then((r) => setExams(r.data)).catch(console.error);
  };

  useEffect(() => {
    loadExams();
  }, []);

  useEffect(() => {
    if (!selectedExam) return;
    api<{ data: Subject[] }>(`/exams/${selectedExam}/subjects`).then((r) => setSubjects(r.data)).catch(console.error);
  }, [selectedExam]);

  useEffect(() => {
    if (!selectedSubject) return;
    api<{ data: Topic[] }>(`/subjects/${selectedSubject}/topics`).then((r) => setTopics(r.data)).catch(console.error);
  }, [selectedSubject]);

  const createExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      await api('/admin/exams', { method: 'POST', token, body: JSON.stringify(examForm) });
      setMessage('Exam created successfully');
      setExamForm({ name: '', slug: '', category: 'upsc', description: '' });
      loadExams();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Failed');
    }
  };

  const createSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !selectedExam) return;
    try {
      await api('/admin/subjects', {
        method: 'POST',
        token,
        body: JSON.stringify({ ...subjectForm, examId: selectedExam }),
      });
      setMessage('Subject created');
      setSubjectForm({ name: '', slug: '' });
      api<{ data: Subject[] }>(`/exams/${selectedExam}/subjects`).then((r) => setSubjects(r.data));
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Failed');
    }
  };

  const createTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !selectedSubject || !selectedExam) return;
    try {
      await api('/admin/topics', {
        method: 'POST',
        token,
        body: JSON.stringify({ ...topicForm, subjectId: selectedSubject, examId: selectedExam }),
      });
      setMessage('Topic created');
      setTopicForm({ name: '', slug: '' });
      api<{ data: Topic[] }>(`/subjects/${selectedSubject}/topics`).then((r) => setTopics(r.data));
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Failed');
    }
  };

  const deleteExam = async (id: string) => {
    if (!token || !confirm('Delete this exam?')) return;
    await api(`/admin/exams/${id}`, { method: 'DELETE', token });
    loadExams();
  };

  return (
    <div>
      <h1 className="text-2xl font-bold">Exams & Taxonomy</h1>
      <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">Manage exams, subjects, and topics.</p>
      {message && <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-green-900/20">{message}</p>}

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <form onSubmit={createExam} className="card space-y-4">
          <h2 className="font-semibold flex items-center gap-2"><Plus className="h-4 w-4" /> Add Exam</h2>
          <input className="input" placeholder="Exam name" value={examForm.name} onChange={(e) => setExamForm({ ...examForm, name: e.target.value })} required />
          <input className="input" placeholder="slug (e.g. upsc-cse)" value={examForm.slug} onChange={(e) => setExamForm({ ...examForm, slug: e.target.value })} required />
          <select className="input" value={examForm.category} onChange={(e) => setExamForm({ ...examForm, category: e.target.value })}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <textarea className="input" placeholder="Description" rows={2} value={examForm.description} onChange={(e) => setExamForm({ ...examForm, description: e.target.value })} />
          <CtaButton type="submit" label="Create Exam" />
        </form>

        <div className="card">
          <h2 className="font-semibold">Existing Exams</h2>
          <ul className="mt-4 max-h-64 space-y-2 overflow-y-auto">
            {exams.map((exam) => (
              <li key={exam._id} className="flex items-center justify-between rounded-lg border border-gray-200 p-3 dark:border-gray-700">
                <button type="button" onClick={() => setSelectedExam(exam._id)} className="text-left text-sm font-medium hover:text-primary-600">
                  {exam.name}
                </button>
                {token && (
                  <button onClick={() => deleteExam(exam._id)} className="text-red-500 hover:text-red-700">
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {selectedExam && (
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <form onSubmit={createSubject} className="card space-y-4">
            <h2 className="font-semibold">Add Subject</h2>
            <input className="input" placeholder="Subject name" value={subjectForm.name} onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })} required />
            <input className="input" placeholder="slug" value={subjectForm.slug} onChange={(e) => setSubjectForm({ ...subjectForm, slug: e.target.value })} required />
            <CtaButton type="submit" label="Create Subject" />
          </form>
          <div className="card">
            <h2 className="font-semibold">Subjects</h2>
            <ul className="mt-4 space-y-2">
              {subjects.map((s) => (
                <li key={s._id}>
                  <button type="button" onClick={() => setSelectedSubject(s._id)} className="text-sm hover:text-primary-600">
                    {s.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {selectedSubject && (
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <form onSubmit={createTopic} className="card space-y-4">
            <h2 className="font-semibold">Add Topic</h2>
            <input className="input" placeholder="Topic name" value={topicForm.name} onChange={(e) => setTopicForm({ ...topicForm, name: e.target.value })} required />
            <input className="input" placeholder="slug" value={topicForm.slug} onChange={(e) => setTopicForm({ ...topicForm, slug: e.target.value })} required />
            <CtaButton type="submit" label="Create Topic" />
          </form>
          <div className="card">
            <h2 className="font-semibold">Topics</h2>
            <ul className="mt-4 space-y-2">
              {topics.map((t) => (
                <li key={t._id} className="text-sm">{t.name}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
