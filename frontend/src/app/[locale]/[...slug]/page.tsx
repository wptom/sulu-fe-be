import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import { LOCALES, type Locale, getPages, getPageBySlug, getPageAlternates, formatDate, extractContent } from '@/lib/sulu';
import PageContent from '@/components/PageContent';
import ApiEndpointBadge from '@/components/ApiEndpointBadge';
import { SetAlternates } from '@/components/LocaleAlternatesProvider';

interface Props {
  params: Promise<{ locale: Locale; slug: string[] }>;
}

export async function generateStaticParams() {
  const results: { locale: string; slug: string[] }[] = [];
  for (const locale of LOCALES) {
    const pages = await getPages(locale);
    for (const page of pages) {
      // suluUrl is like "/en-page-1" — strip leading slash and split by "/"
      const segments = page.suluUrl.replace(/^\//, '').split('/').filter(Boolean);
      if (segments.length > 0) {
        results.push({ locale, slug: segments });
      }
    }
  }
  return results;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const suluUrl = '/' + slug.join('/');
  const result = await getPageBySlug(suluUrl, locale);
  if (!result) return {};
  const { page } = result;
  return {
    title: (page.seoTitle as string | undefined) || page.title,
    description: (page.seoDescription as string | undefined) || (page.excerptDescription as string | undefined),
  };
}

export default async function SlugPage({ params }: Props) {
  const { locale, slug } = await params;
  const suluUrl = '/' + slug.join('/');
  const result = await getPageBySlug(suluUrl, locale);

  if (!result) {
    notFound();
  }

  const { page, id } = result;

  // Fetch locale-specific slugs for all locales in parallel with other data
  const [alternates, ] = await Promise.all([
    getPageAlternates(id),
  ]);

  const apiBase = process.env.SULU_API_URL ?? 'http://localhost:8000';
  const endpoint = `${apiBase}/admin/api/pages/${id}?locale=${locale}&webspace=website&expand=true`;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Push locale alternates into context so LocaleSwitcher (in layout Header) can read them */}
      <SetAlternates alternates={alternates} />
      {/* Breadcrumb */}
      <nav className="mb-8 flex items-center gap-2 text-sm text-gray-400">
        <Link href={`/${locale}`} className="hover:text-brand-600">
          Home
        </Link>
        <span>/</span>
        <span className="text-gray-600 truncate">{page.title}</span>
      </nav>

      {/* Page header */}
      <header className="mb-6">
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <span className="text-xs font-medium bg-brand-100 text-brand-700 rounded-full px-3 py-1">
            {page.template}
          </span>
          <span className="text-xs text-gray-400 font-mono">{suluUrl}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">{page.title}</h1>
        {page.authored && (
          <p className="text-sm text-gray-400">
            {page.publishedState ? 'Published' : 'Draft'}: {formatDate(page.authored, locale)}
          </p>
        )}
      </header>

      <div className="mb-8">
        <ApiEndpointBadge url={endpoint} />
      </div>

      {/* Excerpt */}
      {(page.excerptDescription as string | undefined) && (
        <div className="mb-8 text-lg text-gray-600 border-l-4 border-brand-500 pl-4 italic">
          {page.excerptDescription as string}
        </div>
      )}

      {/* Content blocks */}
      <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm">
        <PageContent content={extractContent(page)} />
      </div>

      {/* Raw data (dev helper) */}
      {process.env.NODE_ENV === 'development' && (
        <details className="mt-10">
          <summary className="text-xs text-gray-400 cursor-pointer hover:text-gray-600">
            Raw API response (dev only)
          </summary>
          <pre className="mt-2 text-xs bg-gray-900 text-green-400 rounded-lg p-4 overflow-auto max-h-96">
            {JSON.stringify(page, null, 2)}
          </pre>
        </details>
      )}
    </div>
  );
}
