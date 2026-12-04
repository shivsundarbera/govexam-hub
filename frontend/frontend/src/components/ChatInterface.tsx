'use client';

import { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Bot, User, Loader2 } from 'lucide-react';
import { api, type ChatConversation, type ChatMessage } from '@/lib/api';
import { useAuthReady } from '@/hooks/useAuthReady';
import { PageLoader } from '@/components/PageLoader';
import { ChatGlowInput } from '@/components/ChatGlowInput';
import { UpgradeBanner } from '@/components/UpgradeBanner';
import { useMembership } from '@/hooks/useMembership';
import { cn } from '@/lib/utils';

const MODES = [
  { id: 'general', label: 'General' },
  { id: 'pyq', label: 'PYQ Help' },
  { id: 'numerical', label: 'Numerical' },
  { id: 'quiz', label: 'Quiz Gen' },
  { id: 'study_plan', label: 'Study Plan' },
];

const LANGUAGES = [
  { id: 'en', label: 'English' },
  { id: 'hi', label: 'Hindi' },
  { id: 'bn', label: 'Bengali' },
];

export function ChatInterface({ conversationId }: { conversationId?: string }) {
  const { ready, token } = useAuthReady();
  const { canUseStudyPlan, remaining, isFree } = useMembership();
  const [conversation, setConversation] = useState<ChatConversation | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState('general');
  const [language, setLanguage] = useState('en');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ready || !token) return;
    const init = async () => {
      if (conversationId) {
        const res = await api<{ data: ChatConversation }>(`/chat/conversations/${conversationId}`, { token });
        setConversation(res.data);
        setMessages(res.data.messages);
        setMode(res.data.mode);
        setLanguage(res.data.language);
      } else {
        const res = await api<{ data: ChatConversation }>('/chat/conversations', {
          method: 'POST',
          token,
          body: JSON.stringify({ mode: 'general', language: 'en' }),
        });
        setConversation(res.data);
      }
    };
    init().catch(console.error);
  }, [ready, token, conversationId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || !conversation || !token) return;
    const userMsg = input.trim();
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    try {
      const res = await api<{ data: { reply: { content: string }; conversation: ChatConversation } }>(
        `/chat/conversations/${conversation._id}/messages`,
        {
          method: 'POST',
          token,
          body: JSON.stringify({ content: userMsg, mode, language }),
        }
      );
      setMessages(res.data.conversation.messages);
      setConversation(res.data.conversation);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sorry, something went wrong. Please try again.';
      if (msg.toLowerCase().includes('upgrade') || msg.toLowerCase().includes('limit')) {
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', content: `⚠️ ${msg} Visit /pricing to upgrade your plan.` },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', content: 'Sorry, something went wrong. Please try again.' },
        ]);
      }
    } finally {
      setLoading(false);
    }
  };

  if (!ready) return <PageLoader label="Loading AI Tutor..." />;

  if (!token) {
    return (
      <div className="card text-center">
        <Bot className="mx-auto h-12 w-12 text-primary-600" />
        <h3 className="mt-4 text-lg font-semibold">Login to use AI Tutor</h3>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
          Get step-by-step explanations, quiz generation, and personalized study plans.
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-12rem)] flex-col rounded-xl border border-gray-200/80 bg-white/95 backdrop-blur-md dark:border-gray-800/80 dark:bg-gray-900/95">
      {isFree && remaining.chatMessagesToday !== null && (
        <div className="border-b border-gray-200 px-4 py-2 dark:border-gray-800">
          <UpgradeBanner
            compact
            message={`Free plan: ${remaining.chatMessagesToday} AI messages left today.`}
          />
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2 border-b border-gray-200 p-4 dark:border-gray-800">
        {MODES.map((m) => {
          const locked = m.id === 'study_plan' && !canUseStudyPlan;
          return (
          <button
            key={m.id}
            onClick={() => !locked && setMode(m.id)}
            disabled={locked}
            title={locked ? 'Requires Study Plus or Complete Prep' : undefined}
            className={cn(
              'rounded-full px-3 py-1 text-xs font-medium transition',
              locked && 'cursor-not-allowed opacity-50',
              mode === m.id
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300'
            )}
          >
            {m.label}{locked ? ' 🔒' : ''}
          </button>
        );})}
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="ml-auto rounded-lg border border-gray-300 bg-white px-2 py-1 text-xs dark:border-gray-700 dark:bg-gray-800"
        >
          {LANGUAGES.map((l) => (
            <option key={l.id} value={l.id}>{l.label}</option>
          ))}
        </select>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Bot className="h-12 w-12 text-primary-600" />
            <h3 className="mt-4 font-semibold">GovExam AI Tutor</h3>
            <p className="mt-2 max-w-md text-sm text-gray-600 dark:text-gray-400">
              Ask about PYQs, request concept explanations, generate quizzes, or get a study plan.
            </p>
          </div>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={cn('flex gap-3', msg.role === 'user' ? 'justify-end' : 'justify-start')}>
            {msg.role === 'assistant' && (
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-100 dark:bg-primary-900/30">
                <Bot className="h-4 w-4 text-primary-600" />
              </div>
            )}
            <div
              className={cn(
                'max-w-[80%] rounded-xl px-4 py-3 text-sm',
                msg.role === 'user'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-900 dark:bg-gray-800 dark:text-gray-100'
              )}
            >
              {msg.role === 'assistant' ? (
                <ReactMarkdown className="prose prose-sm dark:prose-invert max-w-none">{msg.content}</ReactMarkdown>
              ) : (
                msg.content
              )}
            </div>
            {msg.role === 'user' && (
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-200 dark:bg-gray-700">
                <User className="h-4 w-4" />
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Loader2 className="h-4 w-4 animate-spin" /> AI is thinking...
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="border-t border-gray-200/60 p-4 dark:border-gray-800/60">
        <ChatGlowInput
          value={input}
          onChange={setInput}
          onSubmit={sendMessage}
          placeholder="Ask anything about government exams..."
          disabled={loading}
        />
      </div>
    </div>
  );
}
