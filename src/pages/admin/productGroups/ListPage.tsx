import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  useDeleteProductGroupMutation,
  useGetProductGroupsQuery,
  useUpdateProductGroupMutation,
} from '@/store/api/productGroupsApi';
import { useGetCategoriesQuery } from '@/store/api/categoriesApi';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ErrorBlock } from '@/components/ui/ErrorBlock';
import { Icon } from '@/components/ui/Icon';
import { Input } from '@/components/ui/Input';
import { KebabMenu } from '@/components/ui/KebabMenu';
import { ProductImage } from '@/components/ui/ProductImage';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { Toggle } from '@/components/ui/Toggle';
import { useToast } from '@/components/ui/Toast';
import { PageHeader } from '@/components/layout/PageHeader';
import { DataTable } from '@/components/table/DataTable';
import { useDebounced } from '@/hooks/useDebounced';
import { hashGlyph } from '@/utils/productImage';
import { resolveImageUrl } from '@/utils/imageUrl';
import { relativeDate } from '@/utils/relativeDate';
import type { CategoryTreeNode } from '@/types/category';
import type { ProductGroup } from '@/types/productGroup';
import { GroupCreateModal } from './GroupCreateModal';

type SortKey = 'newest' | 'name' | 'oldest';

function flatten(nodes: CategoryTreeNode[]): CategoryTreeNode[] {
  const out: CategoryTreeNode[] = [];
  function walk(xs: CategoryTreeNode[]) {
    for (const n of xs) {
      out.push(n);
      walk(n.children);
    }
  }
  walk(nodes);
  return out;
}

const PAGE_SIZE = 20;

export default function ProductGroupsListPage() {
  const groupsQ = useGetProductGroupsQuery();
  const catsQ = useGetCategoriesQuery();
  const [deleteGroup] = useDeleteProductGroupMutation();
  const [updateGroup] = useUpdateProductGroupMutation();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const q = searchParams.get('q') ?? '';
  const categoryId = searchParams.get('category') ?? '';
  const sort = (searchParams.get('sort') as SortKey) ?? 'newest';
  const page = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10));

  const [searchInput, setSearchInput] = useState(q);
  const debouncedSearch = useDebounced(searchInput, 200);

  const [creating, setCreating] = useState(false);
  const [confirm, setConfirm] = useState<ProductGroup | null>(null);
  const [pendingToggles, setPendingToggles] = useState<Set<string>>(() => new Set());

  // Sync debounced search to URL
  useMemo(() => {
    if (debouncedSearch === q) return;
    setSearchParams((prev) => {
      const sp = new URLSearchParams(prev);
      if (debouncedSearch) sp.set('q', debouncedSearch);
      else sp.delete('q');
      sp.delete('page');
      return sp;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const flatCats = catsQ.data ? flatten(catsQ.data) : [];
  const catById = new Map(flatCats.map((c) => [c.id, c]));

  const filteredSorted = useMemo(() => {
    const all = groupsQ.data ?? [];
    let list = all;
    if (q) {
      const needle = q.toLowerCase();
      list = list.filter(
        (g) =>
          g.name.toLowerCase().includes(needle) ||
          g.slug.toLowerCase().includes(needle) ||
          g.code.toLowerCase().includes(needle),
      );
    }
    if (categoryId) list = list.filter((g) => g.category_id === categoryId);
    list = [...list];
    if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
    else if (sort === 'oldest')
      list.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
    else
      list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    return list;
  }, [groupsQ.data, q, categoryId, sort]);

  const totalPages = Math.max(1, Math.ceil(filteredSorted.length / PAGE_SIZE));
  const clampedPage = Math.min(page, totalPages);
  const pageItems = filteredSorted.slice((clampedPage - 1) * PAGE_SIZE, clampedPage * PAGE_SIZE);

  function setSort(next: SortKey) {
    setSearchParams((prev) => {
      const sp = new URLSearchParams(prev);
      sp.set('sort', next);
      sp.delete('page');
      return sp;
    });
  }
  function setCategory(id: string) {
    setSearchParams((prev) => {
      const sp = new URLSearchParams(prev);
      if (id) sp.set('category', id);
      else sp.delete('category');
      sp.delete('page');
      return sp;
    });
  }
  function setPage(n: number) {
    setSearchParams((prev) => {
      const sp = new URLSearchParams(prev);
      if (n <= 1) sp.delete('page');
      else sp.set('page', String(n));
      return sp;
    });
  }
  function clearFilters() {
    setSearchInput('');
    setSearchParams(new URLSearchParams());
  }

  async function handleDelete() {
    if (!confirm) return;
    try {
      await deleteGroup(confirm.id).unwrap();
      toast(`“${confirm.name}” deleted.`, 'ok');
    } catch {
      toast('Couldn’t delete — try again.', 'err');
    }
  }

  async function toggleField(
    g: ProductGroup,
    field: 'isActive' | 'showOnHome',
    next: boolean,
  ) {
    const key = `${g.id}:${field}`;
    setPendingToggles((prev) => new Set(prev).add(key));
    try {
      await updateGroup({ id: g.id, data: { [field]: next } }).unwrap();
    } catch {
      toast('Couldn’t update — try again.', 'err');
    } finally {
      setPendingToggles((prev) => {
        const s = new Set(prev);
        s.delete(key);
        return s;
      });
    }
  }

  return (
    <>
      <PageHeader
        breadcrumb={[{ label: 'Admin', to: '/admin' }, { label: 'Products' }]}
        title="Products"
        subtitle="Each group rolls up its variants into one catalog card."
        actions={
          <Button variant="accent" size="md" onClick={() => setCreating(true)}>
            <Icon name="plus" size={16} /> New product
          </Button>
        }
      />

      <div className="flex items-center gap-3 mb-5 flex-wrap">
        <div className="relative flex-1 min-w-[260px] max-w-md">
          <Icon
            name="search"
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
          />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by name, slug, or code…"
            className="pl-9"
            aria-label="Search product groups"
          />
        </div>
        <div className="w-56">
          <Select
            value={categoryId}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Category filter"
          >
            <option value="">All categories</option>
            {flatCats.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </div>
        <div className="w-48">
          <Select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} aria-label="Sort">
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="name">Name (A–Z)</option>
          </Select>
        </div>
        <div className="ml-auto text-sm text-ink-500">
          Showing {pageItems.length} of {filteredSorted.length}
        </div>
      </div>

      {groupsQ.error ? (
        <ErrorBlock onRetry={() => void groupsQ.refetch()} />
      ) : groupsQ.isLoading ? (
        <Skeleton className="h-64 rounded-2xl" />
      ) : filteredSorted.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-cream-300 p-16 text-center">
          <Icon name="package" size={32} className="mx-auto text-ink-400 mb-3" />
          <div className="font-display text-2xl mb-1">
            {(groupsQ.data ?? []).length === 0
              ? 'No product groups yet'
              : 'No groups match your filters'}
          </div>
          <p className="text-sm text-ink-500 mb-4">
            {(groupsQ.data ?? []).length === 0
              ? 'Create your first group to start adding variants.'
              : 'Try clearing search or filters.'}
          </p>
          {(groupsQ.data ?? []).length === 0 ? (
            <Button variant="accent" onClick={() => setCreating(true)}>
              <Icon name="plus" size={16} /> New product
            </Button>
          ) : (
            <Button variant="ghost" onClick={clearFilters}>
              Clear filters
            </Button>
          )}
        </div>
      ) : (
        <>
          <DataTable
            rows={pageItems}
            rowKey={(g) => g.id}
            onRowClick={(g) => navigate(`/admin/product-groups/${g.id}`)}
            columns={[
              {
                header: 'Product',
                cell: (g) => {
                  const cat = catById.get(g.category_id);
                  const img = hashGlyph(g.slug, cat?.slug);
                  return (
                    <div className="flex items-center gap-3 min-w-0">
                      {g.cover_image_url ? (
                        <img
                          src={resolveImageUrl(g.cover_image_url)}
                          alt={g.name}
                          className="h-10 w-10 rounded-lg shrink-0 object-cover bg-cream-100"
                        />
                      ) : (
                        <ProductImage
                          image={img}
                          className="h-10 w-10 rounded-lg shrink-0"
                          size={40}
                        />
                      )}
                      <div className="min-w-0">
                        <div className="font-medium text-ink-900 truncate">{g.name}</div>
                        <div className="text-xs text-ink-500 font-mono truncate">
                          <span>{g.code}</span>
                          <span className="mx-1.5 text-ink-300">·</span>
                          <span>/{g.slug}</span>
                        </div>
                      </div>
                    </div>
                  );
                },
              },
              {
                header: 'Category',
                className: 'w-48',
                cell: (g) => {
                  const cat = catById.get(g.category_id);
                  return cat ? (
                    <Badge tone="neutral">{cat.name}</Badge>
                  ) : (
                    <span className="text-sm text-ink-400">—</span>
                  );
                },
              },
              {
                header: 'Active',
                className: 'w-20',
                cell: (g) => (
                  <div onClick={(e) => e.stopPropagation()}>
                    <Toggle
                      checked={g.is_active}
                      onChange={(next) => void toggleField(g, 'isActive', next)}
                      loading={pendingToggles.has(`${g.id}:isActive`)}
                      ariaLabel={`${g.name} active`}
                    />
                  </div>
                ),
              },
              {
                header: 'Show on home',
                className: 'w-32',
                cell: (g) => (
                  <div onClick={(e) => e.stopPropagation()}>
                    <Toggle
                      checked={g.show_on_home}
                      onChange={(next) => void toggleField(g, 'showOnHome', next)}
                      loading={pendingToggles.has(`${g.id}:showOnHome`)}
                      ariaLabel={`Show ${g.name} on home`}
                    />
                  </div>
                ),
              },
              {
                header: 'Date added',
                className: 'w-32',
                cell: (g) => (
                  <span className="text-xs text-ink-500">{relativeDate(g.created_at)}</span>
                ),
              },
              {
                header: '',
                className: 'w-16 text-right',
                cell: (g) => (
                  <div onClick={(e) => e.stopPropagation()}>
                    <KebabMenu
                      items={[
                        {
                          label: 'Edit',
                          icon: <Icon name="edit" size={14} />,
                          onClick: () => navigate(`/admin/product-groups/${g.id}`),
                        },
                        {
                          label: 'View variants',
                          icon: <Icon name="layers" size={14} />,
                          onClick: () => navigate(`/admin/product-groups/${g.id}/variants`),
                        },
                        {
                          label: 'Delete',
                          icon: <Icon name="trash" size={14} />,
                          destructive: true,
                          onClick: () => setConfirm(g),
                        },
                      ]}
                    />
                  </div>
                ),
              },
            ]}
          />

          {totalPages > 1 && (
            <nav
              aria-label="Pagination"
              className="flex items-center justify-center gap-1 mt-8"
            >
              <button
                type="button"
                disabled={clampedPage === 1}
                onClick={() => setPage(clampedPage - 1)}
                aria-label="Previous page"
                className="h-9 w-9 grid place-items-center rounded-lg text-ink-700 hover:bg-cream-100 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <Icon name="chevron-left" size={16} />
              </button>
              {Array.from({ length: totalPages }).map((_, i) => {
                const p = i + 1;
                const active = p === clampedPage;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPage(p)}
                    aria-current={active ? 'page' : undefined}
                    className={
                      'h-9 min-w-9 px-3 rounded-lg text-sm font-medium transition ' +
                      (active
                        ? 'bg-ink-900 text-cream-50'
                        : 'text-ink-700 hover:bg-cream-100')
                    }
                  >
                    {p}
                  </button>
                );
              })}
              <button
                type="button"
                disabled={clampedPage === totalPages}
                onClick={() => setPage(clampedPage + 1)}
                aria-label="Next page"
                className="h-9 w-9 grid place-items-center rounded-lg text-ink-700 hover:bg-cream-100 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <Icon name="chevron-right" size={16} />
              </button>
            </nav>
          )}
        </>
      )}

      <GroupCreateModal open={creating} onClose={() => setCreating(false)} />

      <ConfirmDialog
        open={!!confirm}
        title="Delete product group?"
        body={
          confirm
            ? `“${confirm.name}” and all its variants will be deleted. This cannot be undone.`
            : ''
        }
        onClose={() => setConfirm(null)}
        onConfirm={handleDelete}
      />
    </>
  );
}
