import { Link } from 'react-router-dom';
import { useGetProductGroupsQuery } from '@/store/api/productGroupsApi';
import { useGetCategoriesQuery } from '@/store/api/categoriesApi';
import { useGetCriteriaQuery } from '@/store/api/criteriaApi';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ErrorBlock } from '@/components/ui/ErrorBlock';
import { Icon } from '@/components/ui/Icon';
import { Skeleton } from '@/components/ui/Skeleton';
import { ProductImage } from '@/components/ui/ProductImage';
import { PageHeader } from '@/components/layout/PageHeader';
import { DataTable } from '@/components/table/DataTable';
import { StatCard } from '@/components/dashboard/StatCard';
import { hashGlyph } from '@/utils/productImage';
import { resolveImageUrl } from '@/utils/imageUrl';
import { relativeDate } from '@/utils/relativeDate';
import type { CategoryTreeNode } from '@/types/category';
import type { ProductGroup } from '@/types/productGroup';

function flattenCategories(nodes: CategoryTreeNode[]): CategoryTreeNode[] {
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

export default function DashboardPage() {
  const groupsQ = useGetProductGroupsQuery();
  const catsQ = useGetCategoriesQuery();
  const critQ = useGetCriteriaQuery();

  const groups = groupsQ.data ?? [];
  const cats = catsQ.data ? flattenCategories(catsQ.data) : [];
  const criteria = critQ.data ?? [];

  const sortedRecent = [...groups]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 6);

  const isLoading = groupsQ.isLoading || catsQ.isLoading || critQ.isLoading;
  const error = groupsQ.error ?? catsQ.error ?? critQ.error;

  return (
    <>
      <PageHeader
        title="Operations"
        subtitle="What’s moving and what’s not."
        actions={
          <ButtonLink to="/admin/product-groups" variant="accent" size="md">
            <Icon name="plus" size={16} /> New product group
          </ButtonLink>
        }
      />

      {error ? (
        <ErrorBlock onRetry={() => void groupsQ.refetch()} />
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-32 rounded-2xl" />
              ))
            ) : (
              <>
                <StatCard
                  label="Products"
                  value={groups.length}
                  delta={`Across ${cats.length} categories`}
                  icon="package"
                />
                <StatCard label="Categories" value={cats.length} icon="layers" />
                <StatCard label="Criteria" value={criteria.length} icon="tag" />
                <StatCard
                  label="Most recent"
                  value={sortedRecent[0] ? relativeDate(sortedRecent[0].created_at) : '—'}
                  delta={sortedRecent[0]?.name}
                  icon="spark"
                />
              </>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <RecentGroupsTable
                rows={sortedRecent}
                categories={cats}
                isLoading={isLoading}
              />
            </div>
            <div className="rounded-2xl border border-cream-200 bg-cream-50">
              <div className="px-5 py-4 border-b border-cream-200 flex items-center justify-between">
                <h3 className="font-display text-xl">Tools</h3>
              </div>
              <div className="p-5 flex flex-col gap-3">
                <ButtonLink to="/admin/categories" variant="outline" className="justify-between">
                  Manage categories <Icon name="chevron-right" size={14} />
                </ButtonLink>
                <ButtonLink to="/admin/criteria" variant="outline" className="justify-between">
                  Manage criteria <Icon name="chevron-right" size={14} />
                </ButtonLink>
                <ButtonLink to="/admin/users" variant="outline" className="justify-between">
                  Admin users <Icon name="chevron-right" size={14} />
                </ButtonLink>
                <a
                  href="http://localhost:5173"
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm text-ink-600 hover:text-ink-900 mt-2 inline-flex items-center gap-1"
                >
                  View live storefront <Icon name="external" size={14} />
                </a>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}

interface RecentGroupsTableProps {
  rows: ProductGroup[];
  categories: CategoryTreeNode[];
  isLoading: boolean;
}

function RecentGroupsTable({ rows, categories, isLoading }: RecentGroupsTableProps) {
  const catById = new Map(categories.map((c) => [c.id, c]));
  return (
    <div className="rounded-2xl border border-cream-200 bg-cream-50 overflow-hidden">
      <div className="px-5 py-4 flex items-center justify-between border-b border-cream-200">
        <h3 className="font-display text-xl">Recently added</h3>
        <Link to="/admin/product-groups" className="text-sm text-ink-600 hover:text-ink-900">
          View all
        </Link>
      </div>
      {isLoading ? (
        <div className="p-5 flex flex-col gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-12" />
          ))}
        </div>
      ) : (
        <DataTable
          rowKey={(g) => g.id}
          rows={rows}
          empty="No product groups yet."
          columns={[
            {
              header: 'Product',
              cell: (g) => {
                const cat = catById.get(g.category_id);
                const img = hashGlyph(g.slug, cat?.slug);
                return (
                  <Link
                    to={`/admin/product-groups/${g.id}`}
                    className="flex items-center gap-3 group min-w-0"
                  >
                    {g.cover_image_url ? (
                      <img
                        src={resolveImageUrl(g.cover_image_url)}
                        alt={g.name}
                        className="h-10 w-10 rounded-lg shrink-0 object-cover bg-cream-100"
                      />
                    ) : (
                      <ProductImage image={img} className="h-10 w-10 rounded-lg shrink-0" size={40} />
                    )}
                    <div className="min-w-0">
                      <div className="font-medium text-ink-900 group-hover:underline truncate">
                        {g.name}
                      </div>
                      <div className="text-xs text-ink-500 truncate">
                        {cat?.name ?? '—'} · /{g.slug}
                      </div>
                    </div>
                  </Link>
                );
              },
            },
            {
              header: 'Added',
              className: 'w-32',
              cell: (g) => (
                <span className="text-xs text-ink-500">{relativeDate(g.created_at)}</span>
              ),
            },
          ]}
        />
      )}
    </div>
  );
}
