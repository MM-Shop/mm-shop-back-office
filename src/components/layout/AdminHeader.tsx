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
  { label: 'Products', to: '/admin/product-groups' },
  { label: 'Home page', to: '/admin/home' },
  { label: 'Contacts', to: '/admin/contacts' },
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

function useDismiss(open: boolean, close: () => void, ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      if (!ref.current?.contains(e.target as Node)) close();
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') close();
    }
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, close, ref]);
}

export function AdminHeader() {
  const { user, logout } = useAuth();
  const [userOpen, setUserOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const userRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLDivElement>(null);

  useDismiss(userOpen, () => setUserOpen(false), userRef);
  useDismiss(navOpen, () => setNavOpen(false), navRef);

  return (
    <header className="sticky top-0 z-30 bg-cream-50/85 backdrop-blur border-b border-cream-200">
      <div className="max-w-[1400px] mx-auto px-6 h-16 flex items-center justify-between gap-6">
        <div className="flex items-center gap-6 min-w-0">
          <div ref={navRef} className="relative min-[900px]:hidden">
            <button
              type="button"
              onClick={() => setNavOpen((o) => !o)}
              aria-label="Open navigation"
              aria-haspopup="menu"
              aria-expanded={navOpen}
              className="h-9 w-9 grid place-items-center rounded-lg border border-cream-200 hover:bg-cream-100 transition"
            >
              <Icon name={navOpen ? 'close' : 'menu'} size={16} />
            </button>
            {navOpen && (
              <div
                role="menu"
                className="absolute left-0 mt-2 min-w-52 rounded-xl bg-cream-50 border border-cream-200 shadow-card py-1 z-40"
              >
                {NAV_ITEMS.map((l) => (
                  <NavLink
                    key={l.to}
                    to={l.to}
                    end={l.end}
                    onClick={() => setNavOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center px-3 h-9 text-sm font-semibold transition',
                        isActive
                          ? 'bg-ink-900 text-cream-50'
                          : 'text-ink-700 hover:bg-cream-100',
                      )
                    }
                  >
                    {l.label}
                  </NavLink>
                ))}
              </div>
            )}
          </div>
          <Link to="/admin" className="flex items-center gap-2.5 shrink-0" aria-label="NUK Admin">
            <img src="/logo.png" alt="NUK" className="h-8 w-8 object-cover rounded-full" />
            <Badge tone="ink" className="ml-1">
              Admin
            </Badge>
          </Link>
          <nav className="hidden min-[900px]:flex items-center gap-1" aria-label="Admin navigation">
            {NAV_ITEMS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  cn(
                    'h-9 px-3 rounded-lg text-sm font-semibold flex items-center transition',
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
          <div ref={userRef} className="relative">
            <button
              type="button"
              onClick={() => setUserOpen((o) => !o)}
              aria-haspopup="menu"
              aria-expanded={userOpen}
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
            {userOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 min-w-48 rounded-xl bg-cream-50 border border-cream-200 shadow-card py-1 z-40"
              >
                <div className="px-3 py-2 border-b border-cream-200">
                  <div className="text-sm font-medium text-ink-650 truncate">
                    {user?.displayName ?? 'Admin'}
                  </div>
                  <div className="text-xs text-ink-500 font-mono truncate">@{user?.username}</div>
                </div>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setUserOpen(false);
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
