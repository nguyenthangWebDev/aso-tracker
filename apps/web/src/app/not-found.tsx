import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="mx-auto max-w-md px-6 py-24 text-center">
      <p className="text-6xl font-semibold text-faint">404</p>
      <p className="mt-4 text-muted">This page doesn&apos;t exist, or you don&apos;t have access to it.</p>
      <Link href="/dashboard" className="btn-ghost mt-8">Back to your apps</Link>
    </main>
  );
}
