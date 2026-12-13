import { formatAccessDate, getSource } from '../../content/sourceLookup';
import type { SourceStatus } from '../../content/types';
import './sources.css';

export const SOURCE_STATUS_LABEL: Record<SourceStatus, string> = {
  verified: 'Verified',
  candidate: 'Candidate',
  blocked: 'Unchecked',
};

const STATUS_HELP: Record<SourceStatus, string> = {
  verified: 'We have read this page and checked the claim against it.',
  candidate: 'Found but not yet read in full.',
  blocked: 'We could not open this page to check it.',
};

/** One source: title (link), where it is published, when we read it, and how far we have checked it. */
export function Citation({ sourceId, locator }: { sourceId: string; locator?: string }) {
  const s = getSource(sourceId);
  if (!s) {
    return <span className="citation citation--missing">Missing source ({sourceId})</span>;
  }
  return (
    <span className="citation">
      <a className="citation__title" href={s.url} target="_blank" rel="noopener noreferrer">
        {s.title}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
      <span className="citation__meta">
        {s.container && <cite>{s.container}</cite>}
        {s.container && ' · '}
        {s.authors && `${s.authors} · `}
        {s.publisher}
        {locator && ` · ${locator}`}
        {` · accessed ${formatAccessDate(s.accessedAt)}`}
      </span>
      <span className={`source-status source-status--${s.status}`} title={STATUS_HELP[s.status]}>
        <span className="sr-only">Source status: </span>
        {SOURCE_STATUS_LABEL[s.status]}
      </span>
    </span>
  );
}
