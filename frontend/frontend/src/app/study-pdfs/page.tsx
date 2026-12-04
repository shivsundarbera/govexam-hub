'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FileText, Crown, LogIn } from 'lucide-react';
import { useAuthReady } from '@/hooks/useAuthReady';
import { useMembership } from '@/hooks/useMembership';
import { CtaButton } from '@/components/CtaButton';
import { UpgradeBanner } from '@/components/UpgradeBanner';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

interface StudyPdfItem {
  _id: string;
  title: string;
  description: string;
  category: string;
  examCategories: string[];
  year?: number;
  fileSize: number;
  canDownload: boolean;
  requiresLogin: boolean;
  requiresMembership: boolean;
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function StudyPdfsPage() {
  const { ready, token, user } = useAuthReady();
  const { isPremium } = useMembership();
  const [pdfs, setPdfs] = useState<StudyPdfItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};
    fetch(`${API_URL}/study-pdfs`, { headers })
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setPdfs(data.data.pdfs);
        else setError(data.error?.message || 'Could not load PDFs');
      })
      .catch(() => setError('Could not reach server. Start the backend.'))
      .finally(() => setLoading(false));
  }, [token, ready]);

  const handleDownload = async (pdf: StudyPdfItem) => {
    if (!token) return;
    setDownloading(pdf._id);
    setError('');
    try {
      const res = await fetch(`${API_URL}/study-pdfs/${pdf._id}/download`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error?.message || 'Download failed');
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${pdf.title.replace(/[^\w\s.-]/g, '').trim() || 'study-pdf'}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Download failed');
    } finally {
      setDownloading(null);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="mb-8">
        <div className="flex items-center gap-2 text-primary-600">
          <FileText className="h-6 w-6" />
          <span className="text-sm font-semibold uppercase tracking-wide">Premium Library</span>
        </div>
        <h1 className="mt-2 text-3xl font-bold">Study PDF Downloads</h1>
        <p className="mt-2 text-gray-400">
          SSC CGL papers and MCQ sets. Sign in with a Study Plus or Complete Prep membership to download.
        </p>
      </div>

      {!user && ready && (
        <div className="mb-6">
          <UpgradeBanner
            title="Sign in required"
            message="Create an account or log in to access the study PDF library."
          />
          <div className="mt-4 flex gap-3">
            <CtaButton href="/login" label="Login" />
            <CtaButton href="/register" label="Register" variant="secondary" />
          </div>
        </div>
      )}

      {user && !isPremium && ready && (
        <div className="mb-6">
          <UpgradeBanner
            title="Membership required"
            message="Free accounts can browse the list. Upgrade to Study Plus (₹299/mo) or Complete Prep (₹599/mo) to download PDFs."
          />
        </div>
      )}

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="card h-28 animate-pulse card-plain" />
          ))}
        </div>
      ) : pdfs.length === 0 ? (
        <div className="card card-plain text-center">
          <p className="text-gray-500">No PDFs available yet. Run backend: npm run seed:study-pdfs</p>
        </div>
      ) : (
        <div className="space-y-4">
          {pdfs.map((pdf) => (
            <div key={pdf._id} className="card flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="card-title text-base">{pdf.title}</h2>
                  {pdf.year && (
                    <span className="badge bg-primary-100 text-primary-800 dark:bg-primary-900/40">
                      {pdf.year}
                    </span>
                  )}
                  <span className="badge bg-gray-100 uppercase dark:bg-gray-800">{pdf.category}</span>
                </div>
                {pdf.description && (
                  <p className="small-desc mt-1 text-sm">{pdf.description}</p>
                )}
                <p className="mt-2 text-xs text-gray-500">{formatBytes(pdf.fileSize)} · PDF</p>
              </div>
              <div className="shrink-0">
                {pdf.canDownload ? (
                  <CtaButton
                    onClick={() => handleDownload(pdf)}
                    label={downloading === pdf._id ? 'Downloading…' : 'Download PDF'}
                    disabled={downloading === pdf._id}
                  />
                ) : pdf.requiresLogin ? (
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium dark:border-gray-600"
                  >
                    <LogIn className="h-4 w-4" /> Login to unlock
                  </Link>
                ) : (
                  <Link
                    href="/pricing"
                    className="inline-flex items-center gap-2 rounded-lg bg-amber-100 px-4 py-2 text-sm font-semibold text-amber-900 dark:bg-amber-900/40 dark:text-amber-200"
                  >
                    <Crown className="h-4 w-4" /> Upgrade to download
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="mt-8 text-center text-xs text-gray-500">
        PDFs are for personal study only. Do not redistribute without permission.
      </p>
    </div>
  );
}
