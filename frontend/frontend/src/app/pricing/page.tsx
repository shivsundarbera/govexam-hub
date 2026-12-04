'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Crown, Sparkles, X } from 'lucide-react';
import { api, type MembershipSummary, type StudyPlan } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { useAuthReady } from '@/hooks/useAuthReady';
import { CtaButton } from '@/components/CtaButton';
import { cn } from '@/lib/utils';

const COMPARE_ROWS = [
  { label: 'Full PYQ solutions / day', free: '3', basic: '50', pro: 'Unlimited' },
  { label: 'Mock tests / month', free: '1', basic: '5', pro: 'Unlimited' },
  { label: 'AI tutor messages / day', free: '5', basic: '30', pro: 'Unlimited' },
  { label: 'Daily quiz questions', free: '3', basic: '10', pro: 'All' },
  { label: 'Study plan generator', free: false, basic: true, pro: true },
  { label: 'Detailed reports', free: false, basic: true, pro: true },
];

export default function PricingPage() {
  const router = useRouter();
  const { ready, token, user } = useAuthReady();
  const updateUser = useAuthStore((s) => s.updateUser);
  const [plans, setPlans] = useState<StudyPlan[]>([]);
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('monthly');
  const [loading, setLoading] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    api<{ data: StudyPlan[] }>('/membership/plans')
      .then((r) => setPlans(r.data))
      .catch(console.error);
  }, []);

  const subscribe = async (planId: string) => {
    if (planId === 'free') return;
    if (!token) {
      router.push('/login?redirect=/pricing');
      return;
    }
    setLoading(planId);
    setMessage('');
    try {
      const res = await api<{ data: MembershipSummary }>('/membership/subscribe', {
        method: 'POST',
        token,
        body: JSON.stringify({ planId, billingPeriod: billing }),
      });
      if (user) updateUser({ ...user, membership: res.data });
      setMessage(`You are now on ${res.data.planName}! Enjoy full access.`);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Subscription failed');
    } finally {
      setLoading(null);
    }
  };

  const formatPrice = (plan: StudyPlan) => {
    if (plan.price === 0) return '₹0';
    if (billing === 'yearly' && plan.yearlyPriceLabel) return plan.yearlyPriceLabel;
    return plan.priceLabel;
  };

  const formatPeriod = (plan: StudyPlan) => {
    if (plan.price === 0) return 'forever';
    return billing === 'yearly' ? '/year' : '/month';
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-primary-100 px-4 py-1.5 text-sm font-medium text-primary-700 dark:bg-primary-900/40 dark:text-primary-300">
          <Sparkles className="h-4 w-4" /> Membership & Study Plans
        </span>
        <h1 className="mt-4 text-4xl font-extrabold tracking-tight">Choose Your Prep Plan</h1>
        <p className="mx-auto mt-4 max-w-2xl text-gray-600 dark:text-gray-400">
          Start free with limited access. Upgrade when you need unlimited mock tests, AI tutoring, and full solutions.
        </p>

        <div className="mt-8 inline-flex rounded-full border border-gray-200 bg-gray-100 p-1 dark:border-gray-700 dark:bg-gray-800">
          <button
            type="button"
            onClick={() => setBilling('monthly')}
            className={cn(
              'rounded-full px-5 py-2 text-sm font-medium transition',
              billing === 'monthly' ? 'bg-white shadow dark:bg-gray-900' : 'text-gray-600'
            )}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setBilling('yearly')}
            className={cn(
              'rounded-full px-5 py-2 text-sm font-medium transition',
              billing === 'yearly' ? 'bg-white shadow dark:bg-gray-900' : 'text-gray-600'
            )}
          >
            Yearly (Save more)
          </button>
        </div>
      </div>

      {message && (
        <div className="mx-auto mt-6 max-w-2xl rounded-lg bg-green-50 p-4 text-center text-sm text-green-800 dark:bg-green-900/20 dark:text-green-300">
          {message}
        </div>
      )}

      {ready && user?.membership && (
        <div className="mx-auto mt-6 max-w-2xl rounded-lg border border-primary-200 bg-primary-50 p-4 text-center text-sm dark:border-primary-800 dark:bg-primary-950/30">
          Current plan: <strong>{user.membership.planName}</strong>
          {user.membership.expiresAt && (
            <> · Renews {new Date(user.membership.expiresAt).toLocaleDateString()}</>
          )}
        </div>
      )}

      <div className="mt-12 grid gap-8 lg:grid-cols-3">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className={cn(
              'relative flex flex-col rounded-2xl border p-8 shadow-sm',
              plan.popular
                ? 'border-primary-500 bg-white ring-2 ring-primary-500 dark:bg-gray-900'
                : 'border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900'
            )}
          >
            {plan.popular && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary-600 px-4 py-1 text-xs font-bold text-white">
                Most Popular
              </span>
            )}
            <div className="flex items-center gap-2">
              {plan.id !== 'free' && <Crown className="h-5 w-5 text-amber-500" />}
              <h2 className="text-xl font-bold">{plan.name}</h2>
            </div>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{plan.tagline}</p>
            <p className="mt-6">
              <span className="text-4xl font-extrabold">{formatPrice(plan)}</span>
              <span className="text-gray-500"> {formatPeriod(plan)}</span>
            </p>

            <ul className="mt-8 flex-1 space-y-3 text-sm">
              {plan.features.map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
                  {f}
                </li>
              ))}
              {plan.locked.map((f) => (
                <li key={f} className="flex items-start gap-2 text-gray-400">
                  <X className="mt-0.5 h-4 w-4 shrink-0" />
                  {f}
                </li>
              ))}
            </ul>

            {plan.id === 'free' ? (
              <CtaButton href="/register" label="Get Started Free" variant="secondary" className="mt-8 w-full justify-center" />
            ) : (
              <CtaButton
                onClick={() => subscribe(plan.id)}
                label={loading === plan.id ? 'Activating…' : `Choose ${plan.name}`}
                disabled={!!loading || user?.membership?.planId === plan.id}
                className="mt-8 w-full justify-center"
              />
            )}
          </div>
        ))}
      </div>

      <section id="compare" className="mt-20">
        <h2 className="text-center text-2xl font-bold">Plan Comparison</h2>
        <div className="mt-8 overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-gray-50 dark:bg-gray-900">
              <tr>
                <th className="px-4 py-3 font-semibold">Feature</th>
                <th className="px-4 py-3 font-semibold">Free</th>
                <th className="px-4 py-3 font-semibold">Study Plus</th>
                <th className="px-4 py-3 font-semibold">Complete Prep</th>
              </tr>
            </thead>
            <tbody>
              {COMPARE_ROWS.map((row) => (
                <tr key={row.label} className="border-t border-gray-200 dark:border-gray-800">
                  <td className="px-4 py-3">{row.label}</td>
                  <td className="px-4 py-3">
                    {typeof row.free === 'boolean' ? (row.free ? '✓' : '—') : row.free}
                  </td>
                  <td className="px-4 py-3">
                    {typeof row.basic === 'boolean' ? (row.basic ? '✓' : '—') : row.basic}
                  </td>
                  <td className="px-4 py-3">
                    {typeof row.pro === 'boolean' ? (row.pro ? '✓' : '—') : row.pro}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-center text-xs text-gray-500">
          Demo mode — plans activate instantly without payment. Payment gateway can be added later.
        </p>
      </section>
    </div>
  );
}
