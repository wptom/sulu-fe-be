import Link from 'next/link';

export default function NotFound() {
  return (
    <html lang="en">
      <body className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center px-4">
          <p className="text-8xl font-black text-gray-200 select-none">404</p>
          <h1 className="text-2xl font-bold text-gray-800 mt-4 mb-2">Page not found</h1>
          <p className="text-gray-500 mb-8">The page you&apos;re looking for doesn&apos;t exist.</p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-brand-600 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-brand-700 transition-colors no-underline"
          >
            Go home
          </Link>
        </div>
      </body>
    </html>
  );
}
