import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@/components/ui/Icon';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export function Breadcrumb({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="flex items-center gap-2 text-sm text-ink-500 flex-wrap"
    >
      {items.map((item, i) => (
        <Fragment key={`${item.label}-${i}`}>
          {i > 0 && <Icon name="chevron-right" size={14} className="text-ink-400" />}
          {item.to ? (
            <Link to={item.to} className="hover:text-ink-650 transition">
              {item.label}
            </Link>
          ) : (
            <span className="text-ink-650" aria-current="page">
              {item.label}
            </span>
          )}
        </Fragment>
      ))}
    </nav>
  );
}
