type InventoryFiltersProps = {
  categories: string[];
  search: string;
  onSearchChange: (value: string) => void;
  category: string;
  onCategoryChange: (value: string) => void;
  stockThreshold: number;
  onStockThresholdChange: (value: number) => void;
  minPrice: number;
  onMinPriceChange: (value: number) => void;
  maxPrice: number;
  onMaxPriceChange: (value: number) => void;
  onReset: () => void;
};

export default function InventoryFilters({
  categories,
  search,
  onSearchChange,
  category,
  onCategoryChange,
  stockThreshold,
  onStockThresholdChange,
  minPrice,
  onMinPriceChange,
  maxPrice,
  onMaxPriceChange,
  onReset,
}: InventoryFiltersProps) {
  return (
    <div className="filter-row">
      <label className="filter-field">
        <span>Global search</span>
        <input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search product name, SKU, or category"
        />
      </label>

      <label className="filter-field">
        <span>Category</span>
        <select value={category} onChange={(event) => onCategoryChange(event.target.value)}>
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
          onChange={(event) => onStockThresholdChange(Number(event.target.value))}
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
              onChange={(event) => onMinPriceChange(Number(event.target.value))}
            />
          </label>
          <label>
            Max
            <input
              type="number"
              min="0"
              step="1"
              value={maxPrice}
              onChange={(event) => onMaxPriceChange(Number(event.target.value))}
            />
          </label>
        </div>
      </div>

      <button className="reset-button" type="button" onClick={onReset}>
        Reset filters
      </button>
    </div>
  );
}
