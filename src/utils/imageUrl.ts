// Resolve an image URL returned by the API (e.g. "/uploads/abc.png") against the API origin.
// Absolute URLs pass through.
export function resolveImageUrl(url: string): string {
  if (/^https?:\/\//i.test(url)) return url;
  const base = import.meta.env.VITE_API_BASE_URL ?? '';
  return `${base}${url}`;
}
