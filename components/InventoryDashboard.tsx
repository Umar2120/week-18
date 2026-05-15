import InventoryFilters from './InventoryFilters';
import InventoryTable from './InventoryTable';
import AnalyticsPanel from './AnalyticsPanel';
import { useAnalyticsData } from '../hooks/useAnalytics';
import { useInventoryData } from '../hooks/useInventory';

export default function InventoryDashboard() {
  const inventory = useInventoryData();
  const analytics = useAnalyticsData();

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
            <span>{inventory.totalItems.toLocaleString()}</span>
            <p>Total SKUs</p>
          </div>
          <div>
            <span>{inventory.totalPages}</span>
            <p>Pages</p>
          </div>
          <div>
            <span>50</span>
            <p>Rows per page</p>
          </div>
        </div>
      </section>

      <section className="analytics-panel" id="analytics">
        <AnalyticsPanel analytics={analytics.analytics} loading={analytics.loading} error={analytics.error} />
      </section>

      <section className="filter-panel">
        <InventoryFilters
          categories={inventory.categories}
          search={inventory.search}
          onSearchChange={inventory.setSearch}
          category={inventory.category}
          onCategoryChange={(value) => {
            inventory.setCategory(value);
            inventory.setPage(1);
          }}
          stockThreshold={inventory.stockThreshold}
          onStockThresholdChange={(value) => {
            inventory.setStockThreshold(value);
            inventory.setPage(1);
          }}
          minPrice={inventory.minPrice}
          onMinPriceChange={(value) => {
            inventory.setMinPrice(value);
            inventory.setPage(1);
          }}
          maxPrice={inventory.maxPrice}
          onMaxPriceChange={(value) => {
            inventory.setMaxPrice(value);
            inventory.setPage(1);
          }}
          onReset={inventory.resetFilters}
        />
      </section>

      <section className="table-shell" id="products">
        <InventoryTable
          items={inventory.items}
          loading={inventory.loading}
          error={inventory.error}
          page={inventory.page}
          totalPages={inventory.totalPages}
          totalItems={inventory.totalItems}
          onPrevious={() => inventory.setPage((current) => Math.max(1, current - 1))}
          onNext={() => inventory.setPage((current) => Math.min(inventory.totalPages, current + 1))}
          sortBy={inventory.sortBy}
          sortDir={inventory.sortDir}
          onSort={inventory.toggleSort}
          onExport={inventory.exportToCsv}
        />
      </section>
    </main>
  );
}
