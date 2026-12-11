import type { ReactNode } from 'react';
import { Breadcrumb, type BreadcrumbItem } from './Breadcrumb';

export interface PageHeaderProps {
  breadcrumb?: BreadcrumbItem[];
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}

export function PageHeader({ breadcrumb, title, subtitle, actions }: PageHeaderProps) {
  return (
    <header className="mb-4">
      {breadcrumb && breadcrumb.length > 0 && (
        <div className="mb-[3px]">
          <Breadcrumb items={breadcrumb} />
        </div>
      )}
      <div className="flex items-end justify-between gap-3 flex-wrap">
        <div className="min-w-0">
          <h1 className="font-display text-3xl md:text-4xl leading-tight text-balance">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-1 text-ink-600 text-pretty max-w-2xl">{subtitle}</p>
          )}
        </div>
        {actions && <div className="flex items-center gap-2 flex-wrap">{actions}</div>}
      </div>
    </header>
  );
}
