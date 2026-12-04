'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, Bot, ClipboardList, Crown, FileText, GraduationCap, LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { ThemeToggle } from './ThemeToggle';
import { useAuthStore } from '@/lib/store';
import { useMounted } from '@/hooks/useMounted';
import { cn } from '@/lib/utils';
import { CtaButton } from '@/components/CtaButton';

const navLinks = [
  { href: '/question-bank', label: 'Question Bank', icon: BookOpen },
  { href: '/mock-tests', label: 'Mock Tests', icon: ClipboardList },
  { href: '/pricing', label: 'Pricing', icon: Crown },
  { href: '/chat', label: 'AI Tutor', icon: Bot },
  { href: '/study-pdfs', label: 'Study PDFs', icon: FileText },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const mounted = useMounted();
  const [mobileOpen, setMobileOpen] = useState(false);
  const showAuthed = mounted && user;

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-black/40 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-600 text-white">
            <GraduationCap className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold text-white">
            GovExam <span className="text-primary-600">Hub</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition',
                pathname.startsWith(href)
                  ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300'
                  : 'text-gray-300 hover:bg-white/10'
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {showAuthed ? (
            <>
              <Link href="/dashboard" className="hidden items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-gray-300 hover:bg-white/10 sm:flex">
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Link>
              {user.membership && !user.membership.isPremium && (
                <CtaButton href="/pricing" label="Upgrade" className="hidden sm:inline-flex text-xs" />
              )}
              {user.role === 'admin' || user.role === 'moderator' ? (
                <Link href="/admin" className="hidden rounded-lg bg-accent-500 px-3 py-2 text-sm font-semibold text-white hover:bg-accent-600 sm:block">
                  Admin
                </Link>
              ) : null}
              <button onClick={logout} className="hidden rounded-lg p-2 text-gray-300 hover:bg-white/10 sm:block" aria-label="Logout">
                <LogOut className="h-5 w-5" />
              </button>
            </>
          ) : (
            <>
              <CtaButton href="/login" label="Login" variant="secondary" className="hidden sm:inline-flex" />
              <CtaButton href="/register" label="Register" className="hidden sm:inline-flex" />
            </>
          )}
          <button className="rounded-lg p-2 md:hidden" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Menu">
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-gray-200 px-4 py-4 dark:border-gray-800 md:hidden">
          {navLinks.map(({ href, label }) => (
            <Link key={href} href={href} className="block rounded-lg px-3 py-2 text-sm font-medium" onClick={() => setMobileOpen(false)}>
              {label}
            </Link>
          ))}
          {showAuthed ? (
            <>
              <Link href="/dashboard" className="block px-3 py-2 text-sm" onClick={() => setMobileOpen(false)}>Dashboard</Link>
              <button onClick={() => { logout(); setMobileOpen(false); }} className="block px-3 py-2 text-sm text-red-600">Logout</button>
            </>
          ) : (
            <>
              <Link href="/login" className="block px-3 py-2 text-sm" onClick={() => setMobileOpen(false)}>Login</Link>
              <Link href="/register" className="block px-3 py-2 text-sm" onClick={() => setMobileOpen(false)}>Register</Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}
