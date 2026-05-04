/**
 * Generate a SKU like `CLOUD-PAC-9F3D2A` from a slug. The trailing 6 chars are
 * a random hex string so concurrent saves don't collide.
 */
export function generateSku(groupSlug: string): string {
  const prefix = groupSlug
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .slice(0, 18)
    .replace(/-+$/g, '');
  const random = Math.random().toString(16).slice(2, 8).toUpperCase();
  return `${prefix || 'SKU'}-${random}`;
}
