import { redirect, notFound } from 'next/navigation';
import { type Locale, getPage } from '@/lib/sulu';

interface Props {
  params: Promise<{ locale: Locale; id: string }>;
}

/** Legacy UUID-based route — permanently redirect to the SEO-friendly slug URL. */
export default async function LegacyPageRoute({ params }: Props) {
  const { locale, id } = await params;
  const page = await getPage(id, locale);
  if (!page?.url) notFound();
  redirect(`/${locale}${page.url}`);
}
