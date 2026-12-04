'use client';

import { ChatInterface } from '@/components/ChatInterface';

export default function ChatPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">AI Tutor</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Ask questions, get explanations, generate quizzes, and receive personalized study plans.
        </p>
      </div>
      <ChatInterface />
    </div>
  );
}
