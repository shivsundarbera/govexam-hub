import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/components/ThemeProvider';
import { AuthHydration } from '@/components/AuthHydration';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { BackToTop } from '@/components/BackToTop';
import { SiteBackground } from '@/components/SiteBackground';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'GovExam Hub — Government Exam Preparation',
  description: 'Previous year questions, mock tests, detailed solutions, and AI tutoring for UPSC, SSC, Banking, Railway, and State PSC exams.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className} suppressHydrationWarning>
        <SiteBackground />
        <ThemeProvider>
          <AuthHydration />
          <div className="relative z-10 flex min-h-screen flex-col text-gray-100">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
            <BackToTop />
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
