import { useState } from 'react';
import {
  useDeleteCategoryMutation,
  useGetCategoriesQuery,
} from '@/store/api/categoriesApi';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ErrorBlock } from '@/components/ui/ErrorBlock';
import { Icon } from '@/components/ui/Icon';
import { KebabMenu } from '@/components/ui/KebabMenu';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';
import { PageHeader } from '@/components/layout/PageHeader';
import { DataTable } from '@/components/table/DataTable';
import { resolveImageUrl } from '@/utils/imageUrl';
import type { CategoryTreeNode } from '@/types/category';
import { CategoryModal, type CategoryEditTarget } from './CategoryModal';

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  parentName: string | null;
  sortOrder: number;
  imageUrl: string | null;
  childrenCount: number;
}

function flattenForTable(
  nodes: CategoryTreeNode[],
  parentName: string | null = null,
): CategoryRow[] {
  const out: CategoryRow[] = [];
  for (const n of nodes) {
    out.push({
      id: n.id,
      name: n.name,
      slug: n.slug,
      parentId: n.parentId,
      parentName,
      sortOrder: n.sortOrder,
      imageUrl: n.imageUrl,
      childrenCount: n.children.length,
    });
    out.push(...flattenForTable(n.children, n.name));
  }
  return out;
}

export default function CategoriesListPage() {
  const { data, isLoading, error, refetch } = useGetCategoriesQuery();
  const [deleteCategory] = useDeleteCategoryMutation();
  const toast = useToast();

  const [editing, setEditing] = useState<CategoryEditTarget | null>(null);
  const [confirm, setConfirm] = useState<CategoryRow | null>(null);

  const rows = data ? flattenForTable(data) : [];

  function openNew() {
    setEditing({ id: null, name: '', slug: '', parentId: null, sortOrder: 0, imageUrl: null });
  }
  function openEdit(c: CategoryRow) {
    setEditing({
      id: c.id,
      name: c.name,
      slug: c.slug,
      parentId: c.parentId,
      sortOrder: c.sortOrder,
      imageUrl: c.imageUrl,
    });
  }

  async function handleDelete() {
    if (!confirm) return;
    try {
      await deleteCategory(confirm.id).unwrap();
      toast(`Category “${confirm.name}” deleted.`, 'ok');
    } catch {
      toast('Couldn’t delete — try again.', 'err');
    }
  }

  return (
    <>
      <PageHeader
        breadcrumb={[{ label: 'Admin', to: '/admin' }, { label: 'Categories' }]}
        title="Categories"
        subtitle="Top-level aisles in the catalog."
        actions={
          <Button variant="accent" size="md" onClick={openNew}>
            <Icon name="plus" size={16} /> New category
          </Button>
        }
      />

      {error ? (
        <ErrorBlock onRetry={() => void refetch()} />
      ) : isLoading ? (
        <Skeleton className="h-64 rounded-2xl" />
      ) : (
        <DataTable
          rows={rows}
          rowKey={(r) => r.id}
          empty="No categories yet."
          columns={[
            {
              header: 'Name',
              cell: (c) => (
                <div className="flex items-center gap-3 min-w-0">
                  {c.imageUrl ? (
                    <img
                      src={resolveImageUrl(c.imageUrl)}
                      alt={c.name}
                      className="h-8 w-8 rounded-lg object-cover bg-cream-100 shrink-0"
                    />
                  ) : (
                    <div className="h-8 w-8 rounded-lg bg-cream-100 grid place-items-center text-ink-600 shrink-0">
                      <Icon name="layers" size={14} />
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="font-medium text-ink-650 truncate">{c.name}</div>
                    <div className="text-xs text-ink-500 font-mono truncate">/{c.slug}</div>
                  </div>
                </div>
              ),
            },
            {
              header: 'Parent',
              className: 'w-48',
              cell: (c) =>
                c.parentName ? (
                  <span className="text-sm text-ink-700">{c.parentName}</span>
                ) : (
                  <span className="text-sm text-ink-400">—</span>
                ),
            },
            {
              header: 'Children',
              className: 'w-24',
              cell: (c) => <span className="text-ink-700">{c.childrenCount}</span>,
            },
            {
              header: 'Order',
              className: 'w-20',
              cell: (c) => <span className="text-ink-700">{c.sortOrder}</span>,
            },
            {
              header: '',
              className: 'w-16 text-right',
              cell: (c) => (
                <KebabMenu
                  items={[
                    {
                      label: 'Edit',
                      icon: <Icon name="edit" size={14} />,
                      onClick: () => openEdit(c),
                    },
                    {
                      label: 'Delete',
                      icon: <Icon name="trash" size={14} />,
                      destructive: true,
                      onClick: () => setConfirm(c),
                    },
                  ]}
                />
              ),
            },
          ]}
        />
      )}

      <CategoryModal
        open={!!editing}
        target={editing}
        categories={data ?? []}
        onClose={() => setEditing(null)}
      />

      <ConfirmDialog
        open={!!confirm}
        title="Delete category?"
        body={
          confirm
            ? `“${confirm.name}” will be removed. Product groups in this category will become uncategorised.`
            : ''
        }
        onClose={() => setConfirm(null)}
        onConfirm={handleDelete}
      />
    </>
  );
}
