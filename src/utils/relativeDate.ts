const SEC = 1000;
const MIN = 60 * SEC;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;
const MONTH = 30 * DAY;

/**
 * The API returns timestamps as either ISO strings (storefront listing) or Unix
 * milliseconds (admin endpoints, courtesy of Slonik's default timestamp coercion).
 * Accept both, plus Date instances, and bail to "—" on missing/invalid input.
 */
export function relativeDate(input: string | number | Date | null | undefined): string {
  if (input === null || input === undefined || input === '') return '—';
  const d = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(d.getTime())) return '—';
  const diff = Date.now() - d.getTime();

  if (diff < MIN) return 'just now';
  if (diff < HOUR) return `${Math.floor(diff / MIN)}m ago`;
  if (diff < DAY) return `${Math.floor(diff / HOUR)}h ago`;
  if (diff < WEEK) return `${Math.floor(diff / DAY)}d ago`;
  if (diff < MONTH) return `${Math.floor(diff / WEEK)}w ago`;
  if (diff < 365 * DAY) return `${Math.floor(diff / MONTH)}mo ago`;
  return d.toLocaleDateString();
}
