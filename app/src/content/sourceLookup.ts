import { SOURCES } from './sources';
import type { SourceRecord } from './schema';

const BY_ID = new Map(SOURCES.map((s) => [s.id, s]));

export function getSource(id: string): SourceRecord | undefined {
  return BY_ID.get(id);
}

/** "2026-12-13" → "13 December 2026" (fixed to UTC so it never shifts a day). */
export function formatAccessDate(iso: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${iso}T00:00:00Z`));
}
