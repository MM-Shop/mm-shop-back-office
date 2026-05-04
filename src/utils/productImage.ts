export const GLYPHS = [
  'pacifier',
  'bottle',
  'cup',
  'stack',
  'teether',
  'plush',
  'towel',
  'sack',
  'shirt',
] as const;

export type Glyph = (typeof GLYPHS)[number];

const CATEGORY_GLYPH_HINT: Record<string, Glyph> = {
  pacifiers: 'pacifier',
  bottles: 'bottle',
  cups: 'cup',
  toys: 'stack',
  bath: 'towel',
  sleep: 'sack',
  apparel: 'shirt',
  teethers: 'teether',
  plushies: 'plush',
};

function fnv1a(s: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export interface ProductImageHash {
  hue: number;
  sat: number;
  glyph: Glyph;
}

export function hashGlyph(slug: string, categorySlug?: string): ProductImageHash {
  const h = fnv1a(slug || 'mm-shop');
  const hinted = categorySlug ? CATEGORY_GLYPH_HINT[categorySlug.toLowerCase()] : undefined;
  const glyph: Glyph = hinted ?? GLYPHS[(h >>> 16) % GLYPHS.length];
  return {
    hue: h % 360,
    sat: 30 + ((h >>> 8) % 35),
    glyph,
  };
}
