'use client';

import { useEffect, useState } from 'react';
import { FileUp, Play, Trash2, Loader2 } from 'lucide-react';
import { api, type Exam } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { CtaButton } from '@/components/CtaButton';
import { uploadFormData, type QuestionPaper, type Subject } from '@/lib/adminApi';

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-gray-100 text-gray-700',
  processing: 'bg-blue-100 text-blue-700',
  done: 'bg-green-100 text-green-700',
  failed: 'bg-red-100 text-red-700',
};

export default function AdminPapersPage() {
  const { token } = useAuthStore();
  const [papers, setPapers] = useState<QuestionPaper[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [parsingId, setParsingId] = useState<string | null>(null);

  const [form, setForm] = useState({ examId: '', year: new Date().getFullYear(), title: '', subjectId: '' });
  const [file, setFile] = useState<File | null>(null);
  const [parseSubject, setParseSubject] = useState<Record<string, string>>({});
  const [subjectsByExam, setSubjectsByExam] = useState<Record<string, Subject[]>>({});

  const loadPapers = () => {
    if (!token) return;
    api<{ data: QuestionPaper[] }>('/admin/papers', { token }).then((r) => setPapers(r.data)).catch(console.error);
  };

  useEffect(() => {
    api<{ data: Exam[] }>('/exams').then((r) => setExams(r.data)).catch(console.error);
  }, []);

  useEffect(() => {
    if (!token) return;
    loadPapers();
  }, [token]);

  useEffect(() => {
    papers.forEach((p) => {
      const examId = typeof p.examId === 'object' && p.examId ? (p.examId as { _id: string })._id : null;
      if (!examId) return;
      setSubjectsByExam((prev) => {
        if (prev[examId]) return prev;
        api<{ data: Subject[] }>(`/exams/${examId}/subjects`)
          .then((r) => setSubjectsByExam((m) => ({ ...m, [examId]: r.data })))
          .catch(console.error);
        return prev;
      });
    });
  }, [papers]);

  useEffect(() => {
    if (!form.examId) return;
    api<{ data: Subject[] }>(`/exams/${form.examId}/subjects`).then((r) => setSubjects(r.data)).catch(console.error);
  }, [form.examId]);

  const uploadPaper = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !file) return;
    setUploading(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('pdf', file);
      fd.append('examId', form.examId);
      fd.append('year', String(form.year));
      fd.append('title', form.title || file.name);

      await uploadFormData('/admin/papers/upload', fd, token);
      setMessage('PDF uploaded successfully. Click Parse to extract questions.');
      setFile(null);
      loadPapers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const parsePaper = async (paperId: string) => {
    if (!token) return;
    const subjectId = parseSubject[paperId];
    if (!subjectId) {
      setError('Select a subject before parsing');
      return;
    }
    setParsingId(paperId);
    setError('');
    try {
      const res = await api<{ data: { questionsCreated: number } }>(`/admin/papers/${paperId}/parse`, {
        method: 'POST',
        token,
        body: JSON.stringify({ subjectId }),
      });
      setMessage(`Parsed ${res.data.questionsCreated} questions. Review drafts in Questions tab.`);
      loadPapers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Parse failed');
    } finally {
      setParsingId(null);
    }
  };

  const deletePaper = async (id: string) => {
    if (!token || !confirm('Delete this paper?')) return;
    await api(`/admin/papers/${id}`, { method: 'DELETE', token });
    loadPapers();
  };

  return (
    <div>
      <h1 className="text-2xl font-bold">PDF Papers</h1>
      <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
        Upload previous year papers and auto-extract MCQ questions.
      </p>

      {message && <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-green-900/20">{message}</p>}
      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/20">{error}</p>}

      <form onSubmit={uploadPaper} className="card mt-8 space-y-4">
        <h2 className="font-semibold flex items-center gap-2"><FileUp className="h-4 w-4" /> Upload PDF</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <select className="input" value={form.examId} onChange={(e) => setForm({ ...form, examId: e.target.value })} required>
            <option value="">Select Exam</option>
            {exams.map((e) => <option key={e._id} value={e._id}>{e.name}</option>)}
          </select>
          <input type="number" className="input" placeholder="Year" value={form.year} onChange={(e) => setForm({ ...form, year: parseInt(e.target.value) })} required />
        </div>
        <input className="input" placeholder="Paper title (optional)" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <input type="file" accept="application/pdf" onChange={(e) => setFile(e.target.files?.[0] || null)} className="input" required />
        <p className="text-xs text-gray-500">
          PDF should contain numbered questions with (a)(b)(c)(d) options for best results.
        </p>
        <CtaButton type="submit" label={uploading ? 'Uploading...' : 'Upload PDF'} disabled={uploading || !file} />
      </form>

      <div className="card mt-8">
        <h2 className="font-semibold">Uploaded Papers</h2>
        <div className="mt-4 space-y-4">
          {papers.length === 0 && (
            <p className="text-sm text-gray-500">No papers uploaded yet.</p>
          )}
          {papers.map((p) => (
            <div key={p._id} className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-medium">{p.title}</p>
                  <p className="text-xs text-gray-500">
                    {p.examId?.name} · {p.year} · {p.totalQuestions || 0} questions extracted
                  </p>
                  <span className={`badge mt-2 ${STATUS_COLORS[p.parseStatus]}`}>{p.parseStatus}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {p.parseStatus === 'pending' || p.parseStatus === 'failed' ? (
                    <>
                      <select
                        className="input w-auto text-xs"
                        value={parseSubject[p._id] || ''}
                        onChange={(e) => setParseSubject({ ...parseSubject, [p._id]: e.target.value })}
                      >
                        <option value="">Subject for parse</option>
                        {(subjectsByExam[(p.examId as { _id?: string })?._id || ''] || subjects).map((s) => (
                          <option key={s._id} value={s._id}>{s.name}</option>
                        ))}
                      </select>
                      <CtaButton
                        onClick={() => parsePaper(p._id)}
                        label={parsingId === p._id ? 'Parsing...' : 'Parse PDF'}
                        disabled={parsingId === p._id}
                        size="sm"
                      />
                    </>
                  ) : null}
                  <CtaButton
                    href={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:5000'}${p.pdfUrl}`}
                    label="View PDF"
                    variant="secondary"
                    size="sm"
                    target="_blank"
                    rel="noreferrer"
                  />
                  <button onClick={() => deletePaper(p._id)} className="text-red-500">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card mt-6">
        <h3 className="font-semibold text-sm">PDF Format Tips</h3>
        <ul className="mt-2 list-inside list-disc text-xs text-gray-600 dark:text-gray-400">
          <li>Questions numbered as: 1. Question text or Q1. Question text</li>
          <li>Options formatted as: (a) Option A (b) Option B (c) Option C (d) Option D</li>
          <li>Extracted questions are saved as drafts — publish from the Questions page</li>
          <li>Set correct answers manually after import if not detected</li>
        </ul>
      </div>
    </div>
  );
}
