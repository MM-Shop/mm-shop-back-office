import type { SVGProps } from 'react';

export type IconName =
  | 'search'
  | 'cart'
  | 'user'
  | 'menu'
  | 'close'
  | 'chevron-right'
  | 'chevron-left'
  | 'chevron-down'
  | 'check'
  | 'plus'
  | 'minus'
  | 'edit'
  | 'trash'
  | 'filter'
  | 'sort'
  | 'package'
  | 'tag'
  | 'layers'
  | 'grid'
  | 'home'
  | 'external'
  | 'spark'
  | 'shield'
  | 'truck'
  | 'leaf'
  | 'alert'
  | 'phone'
  | 'mail'
  | 'instagram'
  | 'facebook'
  | 'g-pacifier'
  | 'g-bottle'
  | 'g-cup'
  | 'g-stack'
  | 'g-teether'
  | 'g-plush'
  | 'g-towel'
  | 'g-sack'
  | 'g-shirt';

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'name'> {
  name: IconName;
  size?: number;
  className?: string;
  strokeWidth?: number;
}

export function Icon({ name, size = 20, className, strokeWidth = 1.5, ...rest }: IconProps) {
  const props: SVGProps<SVGSVGElement> = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className,
    'aria-hidden': true,
    ...rest,
  };
  switch (name) {
    case 'search':
      return (
        <svg {...props}>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      );
    case 'cart':
      return (
        <svg {...props}>
          <path d="M3 4h2l2.5 11h11l2-8H6.5" />
          <circle cx="9" cy="20" r="1.4" />
          <circle cx="18" cy="20" r="1.4" />
        </svg>
      );
    case 'user':
      return (
        <svg {...props}>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
        </svg>
      );
    case 'menu':
      return (
        <svg {...props}>
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      );
    case 'close':
      return (
        <svg {...props}>
          <path d="M5 5l14 14M19 5l-14 14" />
        </svg>
      );
    case 'chevron-right':
      return (
        <svg {...props}>
          <path d="m9 6 6 6-6 6" />
        </svg>
      );
    case 'chevron-left':
      return (
        <svg {...props}>
          <path d="m15 6-6 6 6 6" />
        </svg>
      );
    case 'chevron-down':
      return (
        <svg {...props}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      );
    case 'check':
      return (
        <svg {...props}>
          <path d="m5 12 5 5L20 7" />
        </svg>
      );
    case 'plus':
      return (
        <svg {...props}>
          <path d="M12 5v14M5 12h14" />
        </svg>
      );
    case 'minus':
      return (
        <svg {...props}>
          <path d="M5 12h14" />
        </svg>
      );
    case 'edit':
      return (
        <svg {...props}>
          <path d="M4 20h4l10-10-4-4L4 16v4Z" />
          <path d="m13 7 4 4" />
        </svg>
      );
    case 'trash':
      return (
        <svg {...props}>
          <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
        </svg>
      );
    case 'filter':
      return (
        <svg {...props}>
          <path d="M4 5h16l-6 8v6l-4-2v-4Z" />
        </svg>
      );
    case 'sort':
      return (
        <svg {...props}>
          <path d="M7 4v16m0 0-3-3m3 3 3-3M17 20V4m0 0-3 3m3-3 3 3" />
        </svg>
      );
    case 'package':
      return (
        <svg {...props}>
          <path d="m3 7 9-4 9 4-9 4-9-4Z" />
          <path d="M3 7v10l9 4 9-4V7" />
          <path d="M12 11v10" />
        </svg>
      );
    case 'tag':
      return (
        <svg {...props}>
          <path d="M3 12V4h8l10 10-8 8L3 12Z" />
          <circle cx="8" cy="8" r="1.2" />
        </svg>
      );
    case 'layers':
      return (
        <svg {...props}>
          <path d="m12 3 9 5-9 5-9-5 9-5Z" />
          <path d="m3 13 9 5 9-5" />
          <path d="m3 17 9 5 9-5" />
        </svg>
      );
    case 'grid':
      return (
        <svg {...props}>
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <rect x="14" y="14" width="7" height="7" rx="1" />
        </svg>
      );
    case 'home':
      return (
        <svg {...props}>
          <path d="m3 11 9-7 9 7v9a1 1 0 0 1-1 1h-5v-7h-6v7H4a1 1 0 0 1-1-1v-9Z" />
        </svg>
      );
    case 'external':
      return (
        <svg {...props}>
          <path d="M14 5h5v5M19 5l-9 9M11 5H6a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5" />
        </svg>
      );
    case 'spark':
      return (
        <svg {...props}>
          <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" />
        </svg>
      );
    case 'shield':
      return (
        <svg {...props}>
          <path d="M12 3 4 6v6c0 5 4 8 8 9 4-1 8-4 8-9V6l-8-3Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case 'truck':
      return (
        <svg {...props}>
          <rect x="2" y="7" width="11" height="10" rx="1" />
          <path d="M13 10h5l3 3v4h-8" />
          <circle cx="7" cy="18" r="1.5" />
          <circle cx="17" cy="18" r="1.5" />
        </svg>
      );
    case 'leaf':
      return (
        <svg {...props}>
          <path d="M4 20s2-12 16-16c0 14-8 18-16 16Z" />
          <path d="M4 20c4-4 8-8 12-12" />
        </svg>
      );
    case 'alert':
      return (
        <svg {...props}>
          <path d="M12 4 2 20h20L12 4Z" />
          <path d="M12 10v5M12 18h.01" />
        </svg>
      );
    case 'phone':
      return (
        <svg {...props}>
          <path d="M5 4h3l2 5-2 1c1 2.5 3 4.5 5.5 5.5l1-2 5 2v3a2 2 0 0 1-2 2A14 14 0 0 1 3 6a2 2 0 0 1 2-2Z" />
        </svg>
      );
    case 'mail':
      return (
        <svg {...props}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3 7 9 6 9-6" />
        </svg>
      );
    case 'instagram':
      return (
        <svg {...props}>
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'facebook':
      return (
        <svg {...props}>
          <path d="M14 8.5V7a1.5 1.5 0 0 1 1.5-1.5H17V3h-2.2A3.8 3.8 0 0 0 11 6.8v1.7H9V11h2v10h3V11h2.2l.8-2.5H14Z" />
        </svg>
      );
    case 'g-pacifier':
      return (
        <svg {...props} strokeWidth={1.4}>
          <circle cx="12" cy="13" r="6" />
          <path d="M12 7v-2a2 2 0 0 1 2-2h1" />
          <circle cx="12" cy="13" r="2" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'g-bottle':
      return (
        <svg {...props} strokeWidth={1.4}>
          <path d="M9 3h6v3l1 2v11a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V8l1-2V3Z" />
          <path d="M9 11h6" />
        </svg>
      );
    case 'g-cup':
      return (
        <svg {...props} strokeWidth={1.4}>
          <path d="M6 7h12l-1 13a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L6 7Z" />
          <path d="M9 4h6v3H9z" />
        </svg>
      );
    case 'g-stack':
      return (
        <svg {...props} strokeWidth={1.4}>
          <rect x="4" y="16" width="16" height="4" rx="1" />
          <rect x="6" y="11" width="12" height="4" rx="1" />
          <rect x="8" y="6" width="8" height="4" rx="1" />
        </svg>
      );
    case 'g-teether':
      return (
        <svg {...props} strokeWidth={1.4}>
          <circle cx="12" cy="12" r="7" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
    case 'g-plush':
      return (
        <svg {...props} strokeWidth={1.4}>
          <circle cx="12" cy="10" r="6" />
          <circle cx="9" cy="9" r="1" fill="currentColor" stroke="none" />
          <circle cx="15" cy="9" r="1" fill="currentColor" stroke="none" />
          <path d="M9 18c0 2 6 2 6 0" />
          <path d="M7 5l-1-2M17 5l1-2" />
        </svg>
      );
    case 'g-towel':
      return (
        <svg {...props} strokeWidth={1.4}>
          <path d="M5 4h14l-1 16H6L5 4Z" />
          <path d="M5 8h14M8 12h8" />
        </svg>
      );
    case 'g-sack':
      return (
        <svg {...props} strokeWidth={1.4}>
          <path d="M8 4h8l3 6v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-8l3-6Z" />
          <path d="M12 4v16" />
        </svg>
      );
    case 'g-shirt':
      return (
        <svg {...props} strokeWidth={1.4}>
          <path d="m4 7 4-3h8l4 3-2 4-2-1v10H8V10L6 11l-2-4Z" />
        </svg>
      );
    default:
      return null;
  }
}
