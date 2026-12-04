'use client';

import { useEffect, useState } from 'react';
import { Search, Filter } from 'lucide-react';
import { api, type Exam, type Question } from '@/lib/api';
import { QuestionCard } from '@/components/QuestionCard';

export default function QuestionsPage() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ exam: '', year: '', difficulty: '' });

  useEffect(() => {
    api<{ data: Exam[] }>('/exams').then((r) => setExams(r.data)).catch(console.error);
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filters.exam) params.set('exam', filters.exam);
    if (filters.year) params.set('year', filters.year);
    if (filters.difficulty) params.set('difficulty', filters.difficulty);

    const endpoint = search.trim()
      ? `/questions/search?q=${encodeURIComponent(search)}`
      : `/questions?${params.toString()}`;

    api<{ data: Question[] }>(endpoint)
      .then((r) => setQuestions(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [filters, search]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Previous Year Questions</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Browse and practice PYQs from UPSC, SSC, Banking, Railway, and more.
        </p>
      </div>

      <div className="mb-6 flex flex-col gap-4 lg:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search questions..."
            className="input pl-10"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={filters.exam}
            onChange={(e) => setFilters({ ...filters, exam: e.target.value })}
            className="input w-auto"
          >
            <option value="">All Exams</option>
            {exams.map((e) => (
              <option key={e._id} value={e._id}>{e.name}</option>
            ))}
          </select>
          <select
            value={filters.year}
            onChange={(e) => setFilters({ ...filters, year: e.target.value })}
            className="input w-auto"
          >
            <option value="">All Years</option>
            {[2024, 2023, 2022, 2021, 2020].map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          <select
            value={filters.difficulty}
            onChange={(e) => setFilters({ ...filters, difficulty: e.target.value })}
            className="input w-auto"
          >
            <option value="">All Difficulty</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card h-32 animate-pulse bg-gray-100 dark:bg-gray-800" />
          ))}
        </div>
      ) : questions.length === 0 ? (
        <div className="card text-center py-12">
          <Filter className="mx-auto h-12 w-12 text-gray-400" />
          <p className="mt-4 text-gray-600">No questions found. Try adjusting filters or run the seed script.</p>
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
