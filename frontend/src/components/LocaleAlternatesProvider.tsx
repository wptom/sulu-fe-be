'use client';

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { Locale } from '@/lib/sulu';

type Alternates = Partial<Record<Locale, string>>;

interface ContextValue {
  alternates: Alternates;
  setAlternates: (a: Alternates) => void;
}

const LocaleAlternatesContext = createContext<ContextValue>({
  alternates: {},
  setAlternates: () => {},
});

/** Place this once in the locale layout, wrapping Header + main + Footer. */
export function LocaleAlternatesProvider({ children }: { children: ReactNode }) {
  const [alternates, setAlternates] = useState<Alternates>({});
  return (
    <LocaleAlternatesContext.Provider value={{ alternates, setAlternates }}>
      {children}
    </LocaleAlternatesContext.Provider>
  );
}

/**
 * Render this inside a page (server component) to push the page's locale
 * alternates into the context that LocaleSwitcher reads from.
 */
export function SetAlternates({ alternates }: { alternates: Alternates }) {
  const { setAlternates } = useContext(LocaleAlternatesContext);
  // Run whenever the page changes (navigation between pages)
  useEffect(() => {
    setAlternates(alternates);
    // Clear on unmount so the next page starts fresh
    return () => setAlternates({});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(alternates)]);
  return null;
}

export function useLocaleAlternates(): Alternates {
  return useContext(LocaleAlternatesContext).alternates;
}
