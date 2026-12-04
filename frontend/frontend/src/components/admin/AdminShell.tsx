'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import {
  LayoutDashboard,
  BookOpen,
  GraduationCap,
  Users,
  ClipboardList,
  FileUp,
  ArrowLeft,
} from 'lucide-react';
import { useAuthReady } from '@/hooks/useAuthReady';
import { PageLoader } from '@/components/PageLoader';
import { cn } from '@/lib/utils';

const links = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
  { href: '/admin/exams', label: 'Exams', icon: GraduationCap },
  { href: '/admin/questions', label: 'Questions', icon: BookOpen },
  { href: '/admin/mock-tests', label: 'Mock Tests', icon: ClipboardList },
  { href: '/admin/papers', label: 'PDF Papers', icon: FileUp },
  { href: '/admin/users', label: 'Users', icon: Users },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { ready, user, token } = useAuthReady();

  useEffect(() => {
    if (!ready) return;
    if (!token) {
      router.push('/login');
      return;
    }
    if (user && user.role !== 'admin' && user.role !== 'moderator') {
      router.push('/dashboard');
    }
  }, [ready, token, user, router]);

  if (!ready) return <PageLoader label="Loading admin panel..." />;
  if (!user || (user.role !== 'admin' && user.role !== 'moderator')) {
    return <PageLoader label="Checking permissions..." />;
  }

  return (
    <div className="mx-auto flex max-w-7xl gap-8 px-4 py-8 sm:px-6">
      <aside className="hidden w-56 shrink-0 lg:block">
        <Link href="/dashboard" className="mb-6 flex items-center gap-2 text-sm text-gray-500 hover:text-primary-600">
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </Link>
        <h2 className="mb-4 text-lg font-bold">Admin Panel</h2>
        <nav className="space-y-1">
          {links.map(({ href, label, icon: Icon, exact }) => {
            const active = exact ? pathname === href : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition',
                  active
                    ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300'
                    : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="min-w-0 flex-1">
        <div className="mb-4 flex gap-2 overflow-x-auto lg:hidden">
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                'whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium',
                pathname === href || (href !== '/admin' && pathname.startsWith(href))
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-800'
              )}
            >
              {label}
            </Link>
          ))}
        </div>
        {children}
      </div>
    </div>
  );
}
