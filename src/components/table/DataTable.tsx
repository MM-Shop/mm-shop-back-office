import type { ReactNode } from 'react';
import { cn } from '@/utils/classNames';

export interface DataTableColumn<Row> {
  header: ReactNode;
  cell: (row: Row, rowIndex: number) => ReactNode;
  className?: string;
  /** Apply min-w-0 + truncate via wrapper. Default: false (caller handles). */
}

export interface DataTableProps<Row> {
  columns: DataTableColumn<Row>[];
  rows: Row[];
  empty?: ReactNode;
  rowKey: (row: Row, i: number) => string;
  onRowClick?: (row: Row) => void;
  className?: string;
}

export function DataTable<Row>({
  columns,
  rows,
  empty = 'No items',
  rowKey,
  onRowClick,
  className,
}: DataTableProps<Row>) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-cream-200 bg-cream-50 overflow-hidden',
        className,
      )}
    >
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-cream-100/60">
            <tr className="text-left text-xs uppercase tracking-wider text-ink-500">
              {columns.map((c, i) => (
                <th key={i} className={cn('px-5 py-3 font-medium', c.className)}>
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-cream-200">
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-5 py-12 text-center text-ink-500"
                >
                  {empty}
                </td>
              </tr>
            ) : (
              rows.map((row, i) => (
                <tr
                  key={rowKey(row, i)}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={cn(
                    'hover:bg-cream-100/40 transition',
                    onRowClick && 'cursor-pointer',
                  )}
                >
                  {columns.map((c, j) => (
                    <td key={j} className={cn('px-5 py-3 align-middle', c.className)}>
                      {c.cell(row, i)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
