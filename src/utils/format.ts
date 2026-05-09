export type StockTone = 'ok' | 'low' | 'out';

export function stockLabel(qty: number): { label: string; tone: StockTone } {
  if (qty <= 0) return { label: 'Out of stock', tone: 'out' };
  if (qty <= 5) return { label: `Only ${qty} left`, tone: 'low' };
  return { label: 'In stock', tone: 'ok' };
}
