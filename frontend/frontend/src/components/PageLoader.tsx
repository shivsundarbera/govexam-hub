export function PageLoader({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="mx-auto flex max-w-7xl flex-col items-center justify-center px-4 py-24 sm:px-6">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600" />
      <p className="mt-4 text-sm text-gray-500">{label}</p>
    </div>
  );
}
