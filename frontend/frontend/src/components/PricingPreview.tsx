'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Check, Crown } from 'lucide-react';
import { api, type StudyPlan } from '@/lib/api';
import { CtaButton } from '@/components/CtaButton';
import { cn } from '@/lib/utils';

export function PricingPreview() {
  const [plans, setPlans] = useState<StudyPlan[]>([]);

  useEffect(() => {
    api<{ data: StudyPlan[] }>('/membership/plans')
      .then((r) => setPlans(r.data))
      .catch(() => setPlans([]));
  }, []);

  if (!plans.length) {
    return (
      <div className="grid gap-6 lg:grid-cols-3">
        {[
          { name: 'Free', price: '₹0', tagline: 'Limited access' },
          { name: 'Study Plus', price: '₹299/mo', tagline: 'Serious prep' },
          { name: 'Complete Prep', price: '₹599/mo', tagline: 'Unlimited' },
        ].map((p) => (
          <div key={p.name} className="card card-plain text-center">
            <h3 className="font-bold">{p.name}</h3>
            <p className="mt-2 text-2xl font-extrabold text-primary-400">{p.price}</p>
            <p className="mt-1 text-sm text-gray-500">{p.tagline}</p>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {plans.map((plan) => (
        <div
          key={plan.id}
          className={cn(
            'card flex flex-col',
            plan.popular && 'ring-2 ring-primary-500'
          )}
        >
          {plan.popular && (
            <span className="badge mb-2 w-fit bg-primary-600 text-white">Most Popular</span>
          )}
          <div className="flex items-center gap-2">
            {plan.id !== 'free' && <Crown className="h-5 w-5 text-amber-500" />}
            <h3 className="card-title text-lg">{plan.name}</h3>
          </div>
          <p className="small-desc mt-1 text-sm">{plan.tagline}</p>
          <p className="mt-4">
            <span className="text-3xl font-extrabold">{plan.priceLabel}</span>
            <span className="text-gray-500"> {plan.price === 0 ? 'forever' : '/month'}</span>
          </p>
          <ul className="mt-6 flex-1 space-y-2 text-sm">
            {plan.features.slice(0, 4).map((f) => (
              <li key={f} className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-green-500" />
                {f}
              </li>
            ))}
          </ul>
          <CtaButton
            href={plan.id === 'free' ? '/register' : '/pricing'}
            label={plan.id === 'free' ? 'Start Free' : `Choose ${plan.name}`}
            variant={plan.popular ? 'primary' : 'secondary'}
            className="mt-6 w-full justify-center"
          />
        </div>
      ))}
      <p className="text-center text-sm text-gray-500 lg:col-span-3">
        <Link href="/pricing" className="font-medium text-primary-400 hover:underline">
          See full plan comparison & subscribe →
        </Link>
      </p>
    </div>
  );
}
