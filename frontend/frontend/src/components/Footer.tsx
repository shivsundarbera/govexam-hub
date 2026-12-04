import Link from 'next/link';
import { GraduationCap } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-black/40 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <GraduationCap className="h-6 w-6 text-primary-600" />
              <span className="font-bold">GovExam Hub</span>
            </div>
            <p className="mt-3 text-sm text-gray-400">
              Your complete platform for government exam preparation with PYQs, mock tests, and AI tutoring.
            </p>
          </div>
          <div>
            <h4 className="font-semibold">Explore</h4>
            <ul className="mt-3 space-y-2 text-sm text-gray-400">
              <li><Link href="/question-bank" className="hover:text-primary-600">Question Bank</Link></li>
              <li><Link href="/mock-tests" className="hover:text-primary-600">Mock Tests</Link></li>
              <li><Link href="/questions" className="hover:text-primary-600">PYQ Bank</Link></li>
              <li><Link href="/daily-quiz" className="hover:text-primary-600">Daily Quiz</Link></li>
              <li><Link href="/resources" className="hover:text-primary-600">Official Sources</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold">Exams</h4>
            <ul className="mt-3 space-y-2 text-sm text-gray-400">
              <li>UPSC CSE</li>
              <li>SSC CGL</li>
              <li>IBPS PO</li>
              <li>Railway NTPC</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold">Account</h4>
            <ul className="mt-3 space-y-2 text-sm text-gray-400">
              <li><Link href="/pricing" className="hover:text-primary-600">Membership Plans</Link></li>
              <li><Link href="/login" className="hover:text-primary-600">Login</Link></li>
              <li><Link href="/register" className="hover:text-primary-600">Register</Link></li>
              <li><Link href="/dashboard" className="hover:text-primary-600">Dashboard</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t border-white/10 pt-8 text-center text-sm text-gray-500">
          © {new Date().getFullYear()} GovExam Hub. Built for aspirants, by aspirants.
        </div>
      </div>
    </footer>
  );
}
