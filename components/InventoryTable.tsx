import { InventoryItem, SortBy, SortDirection } from '../models/inventory';

type InventoryTableProps = {
  items: InventoryItem[];
  loading: boolean;
  error: string | null;
  page: number;
  totalPages: number;
  totalItems: number;
  onPrevious: () => void;
  onNext: () => void;
  sortBy: SortBy;
  sortDir: SortDirection;
  onSort: (column: SortBy) => void;
  onExport: () => void;
};

const SORTABLE_HEADERS: Array<{ column: SortBy; label: string }> = [
  { column: 'name', label: 'Name' },
  { column: 'category', label: 'Category' },
  { column: 'stock', label: 'Stock' },
  { column: 'price', label: 'Price' },
];

export default function InventoryTable({
  items,
  loading,
  error,
  page,
  totalPages,
  totalItems,
  onPrevious,
  onNext,
  sortBy,
  sortDir,
  onSort,
  onExport,
}: InventoryTableProps) {
  const renderSortableHeader = (column: SortBy, label: string) => {
    const isActive = sortBy === column;
    const indicator = isActive ? (sortDir === 'asc' ? 'Low to high' : 'High to low') : 'Sort';

    return (
      <th scope="col" aria-sort={isActive ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}>
        <button className={`sort-button ${isActive ? 'is-active' : ''}`} type="button" onClick={() => onSort(column)}>
          <span>{label}</span>
          <span className="sort-pill">{indicator}</span>
        </button>
      </th>
    );
  };

  const formatCurrency = (value: number) => `$${value.toFixed(2)}`;

  return (
    <>
      <div className="table-toolbar">
        <div>
          <strong>Showing</strong> {items.length} / {totalItems.toLocaleString()} records
        </div>
        <div className="toolbar-actions">
          <button className="export-button" type="button" onClick={onExport} disabled={loading || items.length === 0}>
            Export to CSV
          </button>
          <div className="pagination-controls">
            <button type="button" disabled={page <= 1 || loading} onClick={onPrevious}>
              Previous
            </button>
            <span>
              Page {page} of {totalPages}
            </span>
            <button type="button" disabled={page >= totalPages || loading} onClick={onNext}>
              Next
            </button>
          </div>
        </div>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th scope="col">SKU</th>
              {SORTABLE_HEADERS.map((header) => renderSortableHeader(header.column, header.label))}
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.sku}>
                <td>{item.sku}</td>
                <td>{item.name}</td>
                <td>{item.category}</td>
                <td>{item.stock}</td>
                <td>{formatCurrency(item.price)}</td>
              </tr>
            ))}
          </tbody>
          {items.length === 0 && !loading && !error && (
            <tfoot>
              <tr>
                <td colSpan={5} className="empty-state">
                  No inventory matches your filters.
                </td>
              </tr>
            </tfoot>
          )}
        </table>

        {loading && <div className="loading-overlay">Loading inventory...</div>}
        {error && <div className="error-banner">{error}</div>}
      </div>
    </>
  );
}
