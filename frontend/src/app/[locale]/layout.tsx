import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LOCALES, type Locale, getNavigation } from '@/lib/sulu';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { LocaleAlternatesProvider } from '@/components/LocaleAlternatesProvider';

interface Props {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export async function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return {
    alternates: {
      languages: Object.fromEntries(LOCALES.map((l) => [l, `/${l}`])),
    },
  };
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;

  if (!LOCALES.includes(locale as Locale)) {
    notFound();
  }

  const navPages = await getNavigation('main', locale as Locale);

  return (
    <html lang={locale}>
      <body className="min-h-screen flex flex-col bg-gray-50">
        <LocaleAlternatesProvider>
          <Header locale={locale as Locale} pages={navPages} />
          <main className="flex-1">{children}</main>
          <Footer locale={locale as Locale} />
        </LocaleAlternatesProvider>
      </body>
    </html>
  );
}
