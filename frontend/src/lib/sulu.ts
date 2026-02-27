// ─── Types ────────────────────────────────────────────────────────────────────

export type Locale = 'en' | 'cs' | 'de';

export const LOCALES: Locale[] = ['en', 'cs', 'de'];
export const DEFAULT_LOCALE: Locale = (process.env.SULU_DEFAULT_LOCALE as Locale) ?? 'en';

// Page list item (from admin API)
export interface PageListItem {
  id: string;
  title: string;
  locale: string;
  template: string;
  changed: string;
  authored: string | null;
  publishedState: boolean;
  hasChildren: boolean;
  /** Sulu URL slug, e.g. "/en-page-1" — populated by getPages() via detail fetch */
  suluUrl: string;
  /** Navigation contexts this page is assigned to, e.g. ["main"] */
  navigationContexts: string[];
}

// Full page detail (from admin API)
// Template fields (e.g. "article") are returned at the ROOT level of the JSON,
// not nested under a "content" key — hence the index signature.
export interface SuluPage extends Record<string, unknown> {
  id: string;
  title: string;
  path?: string;
  url: string;
  locale: string;
  template: string;
  changed: string;
  authored: string | null;
  published: string | null;
  publishedState: boolean;
  author?: number | string | null;
  seoTitle?: string;
  seoDescription?: string;
  seoNoIndex?: boolean;
  seoNoFollow?: boolean;
  excerptTitle?: string;
  excerptDescription?: string;
}

// Known Sulu system fields — everything else is template content
export const SULU_SYSTEM_FIELDS = new Set([
  'id', 'title', 'url', 'path', 'locale', 'template', 'changed', 'created',
  'authored', 'published', 'publishedState', 'author', 'changer', 'creator',
  'webspace', 'ghostLocale', 'shadowLocale', 'shadowOn', 'shadowLocales',
  'navigationContexts', 'parentUuid', 'version', 'stage', 'workflowPlace',
  'availableLocales', 'contentLocales', 'lastModified', 'lastModifiedEnabled',
  'linkData', 'linkOn', 'excerptAudienceTargetGroups', 'excerptCategories',
  'excerptSegment', 'excerptTags', 'excerptTitle', 'excerptDescription',
  'seoTitle', 'seoDescription', 'seoKeywords', 'seoCanonicalUrl',
  'seoHideInSitemap', 'seoNoIndex', 'seoNoFollow',
  '_hasPermissions', '_permissions',
]);

export function extractContent(page: SuluPage): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(page).filter(([k]) => !SULU_SYSTEM_FIELDS.has(k)),
  );
}

// ─── API internals ────────────────────────────────────────────────────────────

function apiBase(): string {
  return (process.env.SULU_API_URL ?? 'http://localhost:8000').replace(/\/$/, '');
}

function basicAuth(): string {
  const user = process.env.SULU_ADMIN_USER ?? 'admin';
  const pass = process.env.SULU_ADMIN_PASS ?? 'admin';
  return 'Basic ' + Buffer.from(`${user}:${pass}`).toString('base64');
}

const WEBSPACE = process.env.SULU_WEBSPACE ?? 'website';

async function fetchAdmin<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(`${apiBase()}/admin${path}`);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));

  const res = await fetch(url.toString(), {
    next: { revalidate: 60 },
    headers: {
      Accept: 'application/json',
      Authorization: basicAuth(),
    },
  });

  if (!res.ok) {
    throw new Error(`Sulu Admin API ${res.status}: ${url.toString()}`);
  }

  return res.json() as Promise<T>;
}

// ─── Pages ────────────────────────────────────────────────────────────────────

/**
 * Returns a flat list of all child pages (excludes webspace root/homepage node).
 * Parallel-fetches page detail for each to populate `suluUrl` from the Sulu `url` field.
 */
export async function getPages(locale: Locale): Promise<PageListItem[]> {
  try {
    const commonParams = { locale, webspace: WEBSPACE, flat: 'true', depth: '5' };

    // Step 1: root node (homepage) — we need its ID to query children
    const rootData = await fetchAdmin<{ _embedded: { pages: Array<{ id: string }> } }>(
      '/api/pages',
      commonParams,
    );
    const rootNodes = rootData?._embedded?.pages ?? [];
    if (rootNodes.length === 0) return [];
    const rootId = rootNodes[0].id;

    // Step 2: all children flat
    const childData = await fetchAdmin<{ _embedded: { pages: PageListItem[] } }>(
      '/api/pages',
      { ...commonParams, parentId: rootId },
    );
    const childPages = childData?._embedded?.pages ?? [];
    if (childPages.length === 0) return [];

    // Step 3: parallel-fetch detail for each child to get the Sulu URL slug + navigation contexts
    const details = await Promise.all(
      childPages.map((p) =>
        fetchAdmin<{ url?: string; navigationContexts?: string[] }>(`/api/pages/${p.id}`, { locale, webspace: WEBSPACE })
          .catch(() => ({ url: undefined, navigationContexts: [] })),
      ),
    );

    return childPages.map((page, i) => ({
      ...page,
      suluUrl: details[i]?.url ?? `/__id/${page.id}`,
      navigationContexts: details[i]?.navigationContexts ?? [],
    }));
  } catch (e) {
    console.error('[sulu] getPages error:', e);
    return [];
  }
}

/** Returns only pages assigned to the given Sulu navigation context (e.g. "main"). */
export async function getNavigation(contextKey: string, locale: Locale): Promise<PageListItem[]> {
  const pages = await getPages(locale);
  return pages.filter((p) => p.navigationContexts.includes(contextKey));
}

/** Find a page by its Sulu URL slug (e.g. "/en-page-1"). Returns [page, pageId]. */
export async function getPageBySlug(slug: string, locale: Locale): Promise<{ page: SuluPage; id: string } | null> {
  const pages = await getPages(locale);
  const found = pages.find((p) => p.suluUrl === slug);
  if (!found) return null;
  const page = await getPage(found.id, locale);
  if (!page) return null;
  return { page, id: found.id };
}

/** Fetch the locale-specific URL slug for a page across all locales. */
export async function getPageAlternates(id: string): Promise<Record<Locale, string>> {
  const results = await Promise.all(
    LOCALES.map(async (locale) => {
      const data = await fetchAdmin<{ url?: string }>(`/api/pages/${id}`, { locale, webspace: WEBSPACE })
        .catch(() => ({ url: undefined }));
      return [locale, data?.url ?? '/'] as const;
    }),
  );
  return Object.fromEntries(results) as Record<Locale, string>;
}

export async function getPage(id: string, locale: Locale): Promise<SuluPage | null> {
  try {
    return await fetchAdmin<SuluPage>(`/api/pages/${id}`, {
      locale,
      webspace: WEBSPACE,
      expand: 'true',
    });
  } catch (e) {
    console.error('[sulu] getPage error:', e);
    return null;
  }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function mediaUrl(path: string): string {
  const base = process.env.NEXT_PUBLIC_SULU_MEDIA_URL ?? 'http://localhost:8000';
  return `${base.replace(/\/$/, '')}${path}`;
}

export function formatDate(iso: string | null | undefined, locale: Locale): string {
  if (!iso) return '';
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(iso));
}
