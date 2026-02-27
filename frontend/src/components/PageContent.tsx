import Image from 'next/image';
import { mediaUrl } from '@/lib/sulu';

interface Props {
  content?: Record<string, unknown>;
}

/**
 * Renders Sulu page content blocks.
 * Sulu stores content as a flat key→value map where the keys correspond to
 * property names defined in the page XML template.
 * This component handles the most common property types.
 */
export default function PageContent({ content }: Props) {
  if (!content || Object.keys(content).length === 0) {
    return (
      <div className="text-center py-12 text-gray-400">
        <svg className="mx-auto w-12 h-12 mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <p>No content blocks found.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {Object.entries(content).map(([key, value]) => (
        <ContentBlock key={key} name={key} value={value} />
      ))}
    </div>
  );
}

function ContentBlock({ name, value }: { name: string; value: unknown }) {
  if (value === null || value === undefined || value === '') return null;

  // ── Text / HTML ──────────────────────────────────────────────────────────
  if (typeof value === 'string') {
    const isHtml = /<[a-z][\s\S]*>/i.test(value);
    return (
      <div>
        <FieldLabel name={name} />
        {isHtml ? (
          <div
            className="prose prose-gray max-w-none"
            dangerouslySetInnerHTML={{ __html: value }}
          />
        ) : (
          <p className="text-gray-700 leading-relaxed">{value}</p>
        )}
      </div>
    );
  }

  // ── Boolean ──────────────────────────────────────────────────────────────
  if (typeof value === 'boolean') {
    return (
      <div className="flex items-center gap-2">
        <FieldLabel name={name} />
        <span
          className={`text-xs font-medium px-2 py-0.5 rounded-full ${
            value ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
          }`}
        >
          {value ? 'Yes' : 'No'}
        </span>
      </div>
    );
  }

  // ── Number ───────────────────────────────────────────────────────────────
  if (typeof value === 'number') {
    return (
      <div>
        <FieldLabel name={name} />
        <p className="text-gray-700">{value}</p>
      </div>
    );
  }

  // ── Media object (image) ─────────────────────────────────────────────────
  if (isMediaObject(value)) {
    return (
      <div>
        <FieldLabel name={name} />
        <div className="mt-2 rounded-lg overflow-hidden border border-gray-200">
          <img
            src={mediaUrl(value.url)}
            alt={value.title ?? name}
            className="max-w-full h-auto"
          />
          {value.title && (
            <p className="text-xs text-gray-400 p-2 bg-gray-50">{value.title}</p>
          )}
        </div>
      </div>
    );
  }

  // ── Array ────────────────────────────────────────────────────────────────
  if (Array.isArray(value)) {
    if (value.length === 0) return null;
    return (
      <div>
        <FieldLabel name={name} />
        <ul className="mt-2 space-y-3 border-l-2 border-gray-200 pl-4">
          {value.map((item, i) => (
            <li key={i} className="text-gray-700 text-sm">
              {typeof item === 'object' && item !== null ? (
                <div className="space-y-1">
                  {Object.entries(item as Record<string, unknown>).map(([k, v]) => (
                    typeof v === 'string' && v ? (
                      <div key={k}>
                        <span className="text-xs text-gray-400 uppercase tracking-wide">{k}: </span>
                        <span>{v}</span>
                      </div>
                    ) : null
                  ))}
                </div>
              ) : (
                String(item)
              )}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  // ── Nested object ────────────────────────────────────────────────────────
  if (typeof value === 'object') {
    return (
      <div>
        <FieldLabel name={name} />
        <div className="mt-2 bg-gray-50 rounded-lg p-4 border border-gray-200">
          <PageContent content={value as Record<string, unknown>} />
        </div>
      </div>
    );
  }

  return null;
}

function FieldLabel({ name }: { name: string }) {
  const label = name
    .replace(/([A-Z])/g, ' $1')
    .replace(/_/g, ' ')
    .replace(/^\w/, (c) => c.toUpperCase())
    .trim();

  return <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">{label}</h4>;
}

interface MediaObject {
  url: string;
  title?: string;
  id?: number;
}

function isMediaObject(value: unknown): value is MediaObject {
  return (
    typeof value === 'object' &&
    value !== null &&
    'url' in value &&
    typeof (value as MediaObject).url === 'string'
  );
}
