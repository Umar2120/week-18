import { useEffect, useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

type InventoryItem = {
  sku: string;
  name: string;
  category: string;
  stock: number;
  price: number;
};

type ApiResponse = {
  items: InventoryItem[];
  total: number;
  totalPages: number;
  categories: string[];
};

type CategoryDistribution = {
  category: string;
  value: number;
};

type RestockItem = {
  sku: string;
  name: string;
  category: string;
  stock: number;
};

type AnalyticsResponse = {
  totalSKUs: number;
  totalValue: number;
  outOfStock: number;
  restockItems: RestockItem[];
  categoryDistribution: CategoryDistribution[];
};

const PAGE_SIZE = 50;
const SORTABLE_COLUMNS = ['name', 'category', 'stock', 'price'] as const;

type SortBy = (typeof SORTABLE_COLUMNS)[number];

type SortDirection = 'asc' | 'desc';

const formatCurrency = (value: number) => `$${value.toFixed(2)}`;

export default function InventoryDashboard() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [analyticsError, setAnalyticsError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [category, setCategory] = useState('All Categories');
  const [stockThreshold, setStockThreshold] = useState(100);
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(500);

  const [sortBy, setSortBy] = useState<SortBy>('name');
  const [sortDir, setSortDir] = useState<SortDirection>('asc');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 500);

    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    async function loadAnalytics() {
      setAnalyticsLoading(true);
      setAnalyticsError(null);

      try {
        const res = await fetch('/api/analytics');
        if (!res.ok) throw new Error('Failed to load analytics');
        const data: AnalyticsResponse = await res.json();
        setAnalytics(data);
      } catch (err) {
        setAnalyticsError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setAnalyticsLoading(false);
      }
    }

    loadAnalytics();
  }, []);

  const activeCategory = category !== 'All Categories' ? category : '';

  const query = useMemo(() => {
    const params = new URLSearchParams();
    params.set('page', String(page));
    params.set('pageSize', String(PAGE_SIZE));
    if (debouncedSearch) params.set('search', debouncedSearch);
    if (activeCategory) params.set('category', activeCategory);
    params.set('maxStock', String(stockThreshold));
    params.set('minPrice', String(minPrice));
    params.set('maxPrice', String(maxPrice));
    params.set('sortBy', sortBy);
    params.set('sortDir', sortDir);
    return params.toString();
  }, [page, debouncedSearch, activeCategory, stockThreshold, minPrice, maxPrice, sortBy, sortDir]);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/inventory?${query}`);
        if (!res.ok) throw new Error('Failed to load inventory');
        const data: ApiResponse = await res.json();
        setItems(data.items);
        setCategories(data.categories);
        setTotalPages(data.totalPages);
        setTotalItems(data.total);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [query]);

  const handleSort = (column: SortBy) => {
    if (sortBy === column) {
      setSortDir((current) => (current === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(column);
      setSortDir('desc');
    }
    setPage(1);
  };

  const getSortIndicator = (column: SortBy) => {
    if (sortBy !== column) return 'Sort';
    return sortDir === 'asc' ? 'Low to high' : 'High to low';
  };

  const renderSortableHeader = (column: SortBy, label: string) => (
    <th scope="col" aria-sort={sortBy === column ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}>
      <button
        className={`sort-button ${sortBy === column ? 'is-active' : ''}`}
        type="button"
        onClick={() => handleSort(column)}
      >
        <span>{label}</span>
        <span className="sort-pill">{getSortIndicator(column)}</span>
      </button>
    </th>
  );

  const resetFilters = () => {
    setCategory('All Categories');
    setStockThreshold(100);
    setMinPrice(0);
    setMaxPrice(500);
    setPage(1);
  };

  const exportToCSV = () => {
    const headers = ['SKU', 'Name', 'Category', 'Stock', 'Price'];
    const csvContent = [
      headers.join(','),
      ...items.map(item => [
        `"${item.sku}"`,
        `"${item.name}"`,
        `"${item.category}"`,
        item.stock,
        item.price
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `inventory-export-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <main className="page-shell">
      <nav className="site-navbar" aria-label="Dashboard navigation">
        <div className="navbar-brand">Apex Logistics</div>
        <div className="navbar-links">
          <a href="#analytics">Analytics</a>
          <a href="#products">Products</a>
        </div>
      </nav>

      <section className="hero">
        <div>
          <p className="eyebrow">Apex Logistics</p>
          <h1>Inventory Analytics Dashboard</h1>
          <p className="description">
            Lightning-fast enterprise inventory for 50,000+ SKUs with server-side pagination,
            column filters, debounced search, and sortable analytics.
          </p>
        </div>
        <div className="hero-stats">
          <div>
            <span>{totalItems.toLocaleString()}</span>
            <p>Total SKUs</p>
          </div>
          <div>
            <span>{totalPages}</span>
            <p>Pages</p>
          </div>
          <div>
            <span>{PAGE_SIZE}</span>
            <p>Rows per page</p>
          </div>
        </div>
      </section>

      <section className="analytics-panel" id="analytics">
        <div className="kpi-grid">
          <article className="kpi-card">
            <p className="kpi-label">Total SKUs</p>
            <strong>{analytics?.totalSKUs.toLocaleString() ?? '-'}</strong>
          </article>
          <article className="kpi-card">
            <p className="kpi-label">Total Inventory Value</p>
            <strong>{analytics ? `$${analytics.totalValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}` : '-'}</strong>
          </article>
          <article className="kpi-card">
            <p className="kpi-label">Out of Stock Items</p>
            <strong>{analytics?.outOfStock.toLocaleString() ?? '-'}</strong>
          </article>
        </div>

        {analyticsLoading ? (
          <div className="analytics-loading">Loading analytics...</div>
        ) : analyticsError ? (
          <div className="analytics-error">{analyticsError}</div>
        ) : (
          <div className="chart-grid">
            <div className="chart-card">
              <div className="chart-card-header">
                <h2>Restock Priority</h2>
                <p>Top 10 lowest-stock products</p>
              </div>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart data={analytics?.restockItems ?? []} layout="vertical" margin={{ top: 12, right: 12, left: 24, bottom: 12 }}>
                    <CartesianGrid stroke="#e5e7eb" strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="name" type="category" width={180} tickLine={false} axisLine={false} />
                    <Tooltip formatter={(value: number) => [`${value}`, 'Stock']} />
                    <Bar dataKey="stock" fill="#4f46e5" radius={[4, 4, 4, 4]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="chart-card">
              <div className="chart-card-header">
                <h2>Inventory Value by Category</h2>
                <p>Portfolio distribution by valuation</p>
              </div>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={320}>
                  <PieChart>
                    <Pie data={analytics?.categoryDistribution ?? []} dataKey="value" nameKey="category" innerRadius={70} outerRadius={120} paddingAngle={4}>
                      {analytics?.categoryDistribution.map((entry, index) => (
                        <Cell key={`slice-${entry.category}`} fill={['#4338ca', '#2563eb', '#14b8a6', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#0ea5e9'][index % 8]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => [`$${value.toLocaleString(undefined, { maximumFractionDigits: 0 })}`, 'Value']} />
                    <Legend verticalAlign="bottom" height={36} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </section>

      <section className="filter-panel">
        <div className="filter-row">
          <label className="filter-field">
            <span>Global search</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search product name, SKU, or category"
            />
          </label>

          <label className="filter-field">
            <span>Category</span>
            <select value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }}>
              <option>All Categories</option>
              {categories.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="filter-field">
            <span>Stock level &lt;= {stockThreshold}</span>
            <input
              type="range"
              min="0"
              max="200"
              value={stockThreshold}
              onChange={(event) => { setStockThreshold(Number(event.target.value)); setPage(1); }}
            />
          </label>

          <div className="price-range-group">
            <span>Price range</span>
            <div className="price-inputs">
              <label>
                Min
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={minPrice}
                  onChange={(event) => { setMinPrice(Number(event.target.value)); setPage(1); }}
                />
              </label>
              <label>
                Max
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={maxPrice}
                  onChange={(event) => { setMaxPrice(Number(event.target.value)); setPage(1); }}
                />
              </label>
            </div>
          </div>

          <button className="reset-button" type="button" onClick={resetFilters}>
            Reset filters
          </button>
        </div>
      </section>

      <section className="table-shell" id="products">
        <div className="table-toolbar">
          <div>
            <strong>Showing</strong> {items.length} / {totalItems.toLocaleString()} records
          </div>
          <div className="toolbar-actions">
            <button className="export-button" type="button" onClick={exportToCSV} disabled={loading || items.length === 0}>
              Export to CSV
            </button>
            <div className="pagination-controls">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              >
                Previous
              </button>
              <span>
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages || loading}
                onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
              >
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
                {renderSortableHeader('name', 'Name')}
                {renderSortableHeader('category', 'Category')}
                {renderSortableHeader('stock', 'Stock')}
                {renderSortableHeader('price', 'Price')}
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
          </table>
          {loading && <div className="loading-overlay">Loading inventory...</div>}
          {error && <div className="error-banner">{error}</div>}
        </div>
      </section>
    </main>
  );
}
