import { cn } from '@/utils/classNames';
import { Icon, type IconName } from './Icon';

export interface ProductImageData {
  hue: number;
  sat: number;
  glyph: string;
}

export interface ProductImageProps {
  image: ProductImageData;
  size?: number;
  className?: string;
  showGlyph?: boolean;
}

const GLYPH_TO_ICON: Record<string, IconName> = {
  pacifier: 'g-pacifier',
  bottle: 'g-bottle',
  cup: 'g-cup',
  stack: 'g-stack',
  teether: 'g-teether',
  plush: 'g-plush',
  towel: 'g-towel',
  sack: 'g-sack',
  shirt: 'g-shirt',
};

export function ProductImage({ image, size = 240, className, showGlyph = true }: ProductImageProps) {
  const hue = image?.hue ?? 30;
  const sat = image?.sat ?? 40;
  const glyph = image?.glyph ?? 'package';
  const iconName = GLYPH_TO_ICON[glyph] ?? 'package';

  const bg = `hsl(${hue} ${sat}% 88%)`;
  const bgDark = `hsl(${hue} ${Math.max(sat - 10, 5)}% 78%)`;
  const ink = `hsl(${hue} ${Math.max(sat - 10, 15)}% 28%)`;

  return (
    <div
      className={cn('relative overflow-hidden flex items-center justify-center', className)}
      style={{
        background: `radial-gradient(120% 120% at 30% 20%, ${bg}, ${bgDark})`,
        color: ink,
      }}
      aria-hidden="true"
    >
      <div
        className="absolute inset-0 opacity-[0.07] mix-blend-multiply"
        style={{
          backgroundImage:
            'radial-gradient(circle at 25% 35%, currentColor 1px, transparent 1px), radial-gradient(circle at 75% 65%, currentColor 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />
      {showGlyph && (
        <div className="relative z-10" style={{ opacity: 0.65 }}>
          <Icon name={iconName} size={Math.round(size * 0.35)} strokeWidth={1.2} />
        </div>
      )}
    </div>
  );
}
