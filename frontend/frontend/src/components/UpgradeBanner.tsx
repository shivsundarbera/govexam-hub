import Link from 'next/link';
import { Crown, Lock } from 'lucide-react';
import { CtaButton } from '@/components/CtaButton';

interface UpgradeBannerProps {
  title?: string;
  message: string;
  compact?: boolean;
}

export function UpgradeBanner({
  title = 'Upgrade to unlock',
  message,
  compact = false,
}: UpgradeBannerProps) {
  if (compact) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 dark:border-amber-900/50 dark:bg-amber-950/30">
        <div className="flex items-center gap-2 text-sm text-amber-900 dark:text-amber-200">
          <Lock className="h-4 w-4 shrink-0" />
          <span>{message}</span>
        </div>
        <CtaButton href="/pricing" label="View Plans" className="text-xs" />
      </div>
    );
  }

  return (
    <div className="card card-plain border-2 border-primary-200 bg-gradient-to-br from-primary-50 to-white text-center dark:border-primary-800 dark:from-primary-950/40 dark:to-gray-900">
      <Crown className="mx-auto h-10 w-10 text-amber-500" />
      <h3 className="mt-4 text-lg font-bold">{title}</h3>
      <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{message}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <CtaButton href="/pricing" label="See Membership Plans" />
        <Link href="/pricing#compare" className="text-sm font-medium text-primary-600 hover:underline">
          Compare Free vs Paid
        </Link>
      </div>
    </div>
  );
}
