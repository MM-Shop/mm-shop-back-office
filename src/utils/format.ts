export function formatPrice(amount: number | string): string {
  const n = typeof amount === 'number' ? amount : parseFloat(amount);
  return `$${n.toFixed(2)}`;
}

export function formatPriceRange(range: { min: number; max: number }): string {
  if (range.min === range.max) return formatPrice(range.min);
  return `${formatPrice(range.min)} – ${formatPrice(range.max)}`;
}

export type StockTone = 'ok' | 'low' | 'out';

export function stockLabel(qty: number): { label: string; tone: StockTone } {
  if (qty <= 0) return { label: 'Out of stock', tone: 'out' };
  if (qty <= 5) return { label: `Only ${qty} left`, tone: 'low' };
  return { label: 'In stock', tone: 'ok' };
}
