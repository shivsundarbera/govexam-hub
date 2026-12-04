import Link from 'next/link';
import { CtaButton } from '@/components/CtaButton';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="mt-4 text-gray-400">
        This URL does not exist on GovExam Hub. If you opened{' '}
        <strong className="text-white">localhost:5000</strong>, that is only the API — use the website below.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <CtaButton href="/" label="Home" />
        <CtaButton href="/mock-tests" label="Mock Tests" variant="secondary" />
        <CtaButton href="/pricing" label="Pricing" variant="secondary" />
      </div>
      <p className="mt-8 text-sm text-gray-500">
        Site URL:{' '}
        <Link href="/" className="text-primary-400 hover:underline">
          http://localhost:3000
        </Link>
      </p>
    </div>
  );
}
