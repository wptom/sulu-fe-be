'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import type { PageListItem, Locale } from '@/lib/sulu';
import LocaleSwitcher from './LocaleSwitcher';

interface Props {
  locale: Locale;
  pages: PageListItem[];
}

export default function Header({ locale, pages }: Props) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            href={`/${locale}`}
            className="flex items-center gap-2 font-bold text-xl text-gray-900 hover:text-brand-600 no-underline"
          >
            <span className="inline-block w-7 h-7 rounded-lg bg-brand-600 text-white text-sm flex items-center justify-center font-black">
              S
            </span>
            Sulu
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1 overflow-x-auto">
            {pages.length === 0 && (
              <span className="text-xs text-gray-400 italic px-3">No pages in main navigation</span>
            )}
            {pages.map((page) => {
              const href = `/${locale}${page.suluUrl}`;
              const active = pathname === href;
              return (
                <Link
                  key={page.id}
                  href={href}
                  className={`px-3 py-2 rounded-md text-sm font-medium whitespace-nowrap no-underline transition-colors ${
                    active
                      ? 'bg-brand-600 text-white'
                      : 'text-gray-600 hover:text-brand-600 hover:bg-brand-50'
                  }`}
                >
                  {page.title}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <LocaleSwitcher currentLocale={locale} />
            {/* Hamburger */}
            <button
              className="md:hidden p-2 rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-100"
              onClick={() => setOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              {open ? (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        {open && (
          <div className="md:hidden py-3 border-t border-gray-100">
            {pages.length === 0 && (
              <p className="px-3 py-2 text-sm text-gray-400 italic">No pages in main navigation</p>
            )}
            {pages.map((page) => {
              const href = `/${locale}${page.suluUrl}`;
              const active = pathname === href;
              return (
                <Link
                  key={page.id}
                  href={href}
                  className={`block px-3 py-2 rounded-md text-sm no-underline ${
                    active
                      ? 'bg-brand-600 text-white font-medium'
                      : 'text-gray-700 hover:bg-brand-50 hover:text-brand-600'
                  }`}
                  onClick={() => setOpen(false)}
                >
                  {page.title}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </header>
  );
}
