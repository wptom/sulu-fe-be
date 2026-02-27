interface Props {
  url: string;
}

export default function ApiEndpointBadge({ url }: Props) {
  return (
    <div className="flex items-start gap-2 rounded-lg border border-brand-100 bg-brand-50 px-4 py-3 text-xs font-mono text-brand-700 break-all">
      <span className="shrink-0 font-semibold text-brand-500 uppercase tracking-wide not-italic">
        API
      </span>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="underline underline-offset-2 hover:text-brand-900 transition-colors break-all"
      >
        {url}
      </a>
    </div>
  );
}
