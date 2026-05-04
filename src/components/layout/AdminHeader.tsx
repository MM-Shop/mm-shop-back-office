import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Badge } from '@/components/ui/Badge';
import { Icon } from '@/components/ui/Icon';
import { cn } from '@/utils/classNames';

interface NavItem {
  label: string;
  to: string;
  end?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', to: '/admin', end: true },
  { label: 'Categories', to: '/admin/categories' },
  { label: 'Criteria', to: '/admin/criteria' },
  { label: 'Product groups', to: '/admin/product-groups' },
  { label: 'Admin users', to: '/admin/users' },
];

function initials(name: string | undefined): string {
  if (!name) return 'A';
  const parts = name.trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();
}

export function AdminHeader() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-30 bg-cream-50/85 backdrop-blur border-b border-cream-200">
      <div className="max-w-[1400px] mx-auto px-6 h-16 flex items-center justify-between gap-6">
        <div className="flex items-center gap-6 min-w-0">
          <Link to="/admin" className="flex items-center gap-2.5 shrink-0" aria-label="MM Shop Admin">
            <div
              className="h-8 w-8 rounded-full grid place-items-center"
              style={{ background: 'var(--accent)' }}
              aria-hidden="true"
            >
              <span className="font-display text-cream-50 text-lg leading-none">m</span>
            </div>
            <span className="font-display text-xl tracking-tight whitespace-nowrap">MM Shop</span>
            <Badge tone="ink" className="ml-1">
              Admin
            </Badge>
          </Link>
          <nav className="hidden md:flex items-center gap-1" aria-label="Admin navigation">
            {NAV_ITEMS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  cn(
                    'h-9 px-3 rounded-lg text-sm flex items-center transition',
                    isActive
                      ? 'bg-ink-900 text-cream-50'
                      : 'text-ink-700 hover:bg-cream-100',
                  )
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="http://localhost:5173"
            target="_blank"
            rel="noreferrer"
            className="hidden md:inline-flex items-center gap-1 h-9 px-3 rounded-lg text-sm text-ink-600 hover:text-ink-900 hover:bg-cream-100 transition"
          >
            View storefront <Icon name="external" size={14} />
          </a>
          <div ref={ref} className="relative">
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-haspopup="menu"
              aria-expanded={open}
              className="inline-flex items-center gap-2 h-9 px-2 pr-3 rounded-full border border-cream-200 hover:bg-cream-100 transition"
            >
              <span
                className="h-7 w-7 rounded-full grid place-items-center text-cream-50 text-xs font-medium"
                style={{ background: 'var(--accent)' }}
                aria-hidden="true"
              >
                {initials(user?.displayName ?? user?.username)}
              </span>
              <span className="text-sm text-ink-800 hidden sm:inline max-w-[160px] truncate">
                {user?.displayName ?? user?.username ?? 'Admin'}
              </span>
              <Icon name="chevron-down" size={14} className="text-ink-500" />
            </button>
            {open && (
              <div
                role="menu"
                className="absolute right-0 mt-2 min-w-48 rounded-xl bg-cream-50 border border-cream-200 shadow-card py-1 z-40"
              >
                <div className="px-3 py-2 border-b border-cream-200">
                  <div className="text-sm font-medium text-ink-900 truncate">
                    {user?.displayName ?? 'Admin'}
                  </div>
                  <div className="text-xs text-ink-500 font-mono truncate">@{user?.username}</div>
                </div>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    logout();
                  }}
                  className="w-full text-left flex items-center gap-2 px-3 h-9 text-sm text-ink-700 hover:bg-cream-100"
                >
                  <Icon name="external" size={14} /> Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
