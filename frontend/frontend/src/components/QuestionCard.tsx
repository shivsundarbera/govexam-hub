'use client';

import Link from 'next/link';
import { Calendar, Tag } from 'lucide-react';
import { Badge } from './Badge';
import type { Question } from '@/lib/api';

export function QuestionCard({ question }: { question: Question }) {
  return (
    <Link href={`/questions/${question._id}`} className="card group block">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {question.examId && <Badge>{question.examId.name}</Badge>}
        <Badge variant="difficulty" difficulty={question.difficulty}>{question.difficulty}</Badge>
        <span className="flex items-center gap-1 text-xs text-gray-500">
          <Calendar className="h-3 w-3" /> {question.year}
        </span>
      </div>
      <p className="card-title line-clamp-2 text-base">{question.questionText}</p>
      <div className="mt-3 flex flex-wrap gap-1">
        {question.tags?.slice(0, 2).map((tag) => (
          <span key={tag} className="small-desc flex items-center gap-1 text-xs">
            <Tag className="h-3 w-3" /> {tag}
          </span>
        ))}
      </div>
    </Link>
  );
}
