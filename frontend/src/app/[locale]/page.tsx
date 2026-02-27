import Link from 'next/link';
import { type Locale, getPages, formatDate } from '@/lib/sulu';
import ApiEndpointBadge from '@/components/ApiEndpointBadge';

interface Props {
  params: Promise<{ locale: Locale }>;
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  const pages = await getPages(locale);

  const apiBase = process.env.SULU_API_URL ?? 'http://localhost:8000';
  const listEndpoint = `${apiBase}/admin/api/pages?locale=${locale}&webspace=website&flat=true&depth=5`;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Hero */}
      <section className="text-center mb-16">
        <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
          Sulu CMS Headless
        </h1>
        <p className="text-xl text-gray-500 max-w-2xl mx-auto">
          Content served from Sulu CMS, rendered with Next.js &amp; Tailwind CSS.
        </p>
      </section>

      <div className="mb-8">
        <ApiEndpointBadge url={listEndpoint} />
      </div>

      {/* Page listing */}
      <section>
        <h2 className="text-2xl font-semibold text-gray-800 mb-8 border-b border-gray-200 pb-3">
          Pages
        </h2>

        {pages.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 bg-white p-12 text-center">
            <p className="text-gray-400 text-lg">No pages found.</p>
            <p className="text-sm text-gray-400 mt-2">
              Create pages in the Sulu Admin at{' '}
              <a
                href="http://localhost:8000/admin"
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                localhost:8000/admin
              </a>
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {pages.map((page) => (
              <Link
                key={page.id}
                href={`/${locale}${page.suluUrl}`}
                className="group block bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md hover:border-brand-500 transition-all"
              >
                <h3 className="text-lg font-semibold text-gray-900 group-hover:text-brand-600 mb-2 line-clamp-2">
                  {page.title}
                </h3>
                <p className="text-sm text-gray-500 font-mono truncate mb-4">{page.suluUrl}</p>
                <div className="flex items-center justify-between text-xs text-gray-400">
                  <span className="inline-flex items-center gap-1 bg-gray-100 rounded px-2 py-0.5">
                    {page.template}
                  </span>
                  {page.authored && (
                    <span>{formatDate(page.authored, locale)}</span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
