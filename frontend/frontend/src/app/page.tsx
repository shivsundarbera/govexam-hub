import Link from 'next/link';
import { BookOpen, Bot, ClipboardList, Sparkles, Target, TrendingUp, Users } from 'lucide-react';
import { CtaButton } from '@/components/CtaButton';
import { ExamSeriesBlock } from '@/components/ExamSeriesBlock';
import { PricingPreview } from '@/components/PricingPreview';

const features = [
  {
    icon: BookOpen,
    title: 'Previous Year Questions',
    description: 'Browse thousands of PYQs from UPSC, SSC, Banking, Railway, and State PSC with smart filters.',
    href: '/questions',
  },
  {
    icon: Sparkles,
    title: 'Detailed Solutions',
    description: 'Step-by-step explanations with formulas, diagrams, and alternative solution methods.',
    href: '/questions',
  },
  {
    icon: Bot,
    title: 'AI Tutor',
    description: 'Get instant help, generate quizzes, and receive personalized study plans in multiple languages.',
    href: '/chat',
  },
  {
    icon: ClipboardList,
    title: 'Mock Tests',
    description: 'Timed mock tests with auto-evaluation, score analysis, and rank prediction.',
    href: '/mock-tests',
  },
];

const stats = [
  { icon: BookOpen, value: '10K+', label: 'PYQ Questions' },
  { icon: Users, value: '50K+', label: 'Active Aspirants' },
  { icon: ClipboardList, value: '500+', label: 'Mock Tests' },
  { icon: TrendingUp, value: '92%', label: 'Success Rate' },
];

const exams = ['UPSC CSE', 'SSC CGL', 'IBPS PO', 'RRB NTPC', 'State PSC', 'CDS', 'CAPF'];

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden text-white">
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm backdrop-blur">
              <Target className="h-4 w-4 text-accent-500" /> India&apos;s Smart Exam Prep Platform
            </span>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              Crack Government Exams with{' '}
              <span className="text-accent-500">Confidence</span>
            </h1>
            <p className="mt-6 text-lg text-primary-100 sm:text-xl">
              Access previous year questions, detailed solutions, AI-powered tutoring, and full-length mock tests — all in one place.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <CtaButton href="/questions" label="Explore PYQs" />
              <CtaButton href="/mock-tests" label="Take Mock Test" variant="secondary" />
              <CtaButton href="/pricing" label="View Plans" variant="secondary" />
            </div>
          </div>
          <div className="mt-12 flex flex-wrap gap-2">
            {exams.map((exam) => (
              <span key={exam} className="rounded-full bg-white/10 px-4 py-1.5 text-sm backdrop-blur">{exam}</span>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map(({ icon: Icon, value, label }) => (
            <div key={label} className="card text-center">
              <Icon className="mx-auto h-8 w-8 text-primary-600" />
              <p className="card-title mt-3 text-3xl">{value}</p>
              <p className="small-desc text-sm">{label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-center text-3xl font-bold">Everything You Need to Succeed</h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-gray-600 dark:text-gray-400">
            From PYQ practice to AI tutoring — built for serious government exam aspirants.
          </p>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map(({ icon: Icon, title, description, href }) => (
              <Link key={title} href={href} className="card group block">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary-100 dark:bg-primary-900/30">
                  <Icon className="h-6 w-6 text-primary-600" />
                </div>
                <h3 className="card-title mt-4">{title}</h3>
                <p className="small-desc mt-2 text-sm">{description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="exam-series" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold">200 MCQ Exam Series</h2>
            <p className="mt-2 max-w-2xl text-gray-400">
              Four full sectional tests — 50 MCQs each. Polity &amp; History, Geography &amp; Science, Reasoning &amp; Aptitude, English &amp; Computer.
            </p>
          </div>
          <CtaButton href="/mock-tests" label="All Mock Tests" variant="secondary" />
        </div>
        <div className="mt-10">
          <ExamSeriesBlock />
        </div>
      </section>

      <section id="pricing" className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="text-3xl font-bold">Membership &amp; Study Plans</h2>
            <p className="mx-auto mt-3 max-w-2xl text-gray-400">
              Free to start · Study Plus ₹299/mo · Complete Prep ₹599/mo for unlimited mock tests and AI tutoring.
            </p>
          </div>
          <div className="mt-10">
            <PricingPreview />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6">
        <h2 className="text-3xl font-bold">Ready to Start Your Preparation?</h2>
        <p className="mx-auto mt-3 max-w-xl text-gray-600 dark:text-gray-400">
          Start free, then upgrade to Study Plus (₹299/mo) or Complete Prep (₹599/mo) for unlimited access.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <CtaButton href="/register" label="Get Started Free" size="lg" />
          <CtaButton href="/pricing" label="Compare Plans" variant="secondary" size="lg" />
        </div>
      </section>
    </>
  );
}
