'use client';

import { usePathname, useRouter } from 'next/navigation';
import type { Locale } from '@/lib/sulu';
import { LOCALES } from '@/lib/sulu';
import { useLocaleAlternates } from './LocaleAlternatesProvider';

interface Props {
  currentLocale: Locale;
}

export default function LocaleSwitcher({ currentLocale }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const alternates = useLocaleAlternates();

  function switchLocale(newLocale: Locale) {
    // If the current page provided locale-specific slug alternates, use them.
    const altSlug = alternates[newLocale];
    if (altSlug) {
      router.push(`/${newLocale}${altSlug === '/' ? '' : altSlug}`);
      return;
    }
    // Fallback: replace the locale segment in the current path (works for homepage).
    const segments = pathname.split('/');
    segments[1] = newLocale;
    router.push(segments.join('/'));
  }

  return (
    <div className="flex items-center gap-1 rounded-lg border border-gray-200 p-0.5 bg-gray-50">
      {LOCALES.map((locale) => (
        <button
          key={locale}
          onClick={() => switchLocale(locale)}
          className={`px-2 py-1 rounded text-xs font-semibold uppercase transition-all ${
            locale === currentLocale
              ? 'bg-brand-600 text-white shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          {locale}
        </button>
      ))}
    </div>
  );
}
