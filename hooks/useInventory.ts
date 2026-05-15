import { useEffect, useMemo, useState } from 'react';
import { createInventoryQuery } from '../routes/api';
import {
  ALL_CATEGORIES_LABEL,
  InventoryApiResponse,
  InventoryItem,
  SortBy,
  SortDirection,
} from '../models/inventory';

const PAGE_SIZE = 50;
const DEFAULT_STOCK_THRESHOLD = 100;
const DEFAULT_MIN_PRICE = 0;
const DEFAULT_MAX_PRICE = 500;

export function useInventoryData() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [category, setCategory] = useState(ALL_CATEGORIES_LABEL);
  const [stockThreshold, setStockThreshold] = useState(DEFAULT_STOCK_THRESHOLD);
  const [minPrice, setMinPrice] = useState(DEFAULT_MIN_PRICE);
  const [maxPrice, setMaxPrice] = useState(DEFAULT_MAX_PRICE);

  const [sortBy, setSortBy] = useState<SortBy>('name');
  const [sortDir, setSortDir] = useState<SortDirection>('asc');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 500);

    return () => window.clearTimeout(timer);
  }, [search]);

  const activeCategory = category === ALL_CATEGORIES_LABEL ? '' : category;

  const inventoryUrl = useMemo(
    () =>
      createInventoryQuery({
        page,
        pageSize: PAGE_SIZE,
        search: debouncedSearch,
        category: activeCategory,
        maxStock: stockThreshold,
        minPrice,
        maxPrice,
        sortBy,
        sortDir,
      }),
    [page, debouncedSearch, activeCategory, stockThreshold, minPrice, maxPrice, sortBy, sortDir]
  );

  useEffect(() => {
    let isActive = true;

    async function loadInventory() {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(inventoryUrl);
        if (!response.ok) throw new Error('Failed to load inventory');

        const data: InventoryApiResponse = await response.json();
        if (!isActive) return;

        setItems(data.items);
        setCategories(data.categories);
        setTotalPages(data.totalPages);
        setTotalItems(data.total);
      } catch (err) {
        if (!isActive) return;
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        if (isActive) setLoading(false);
      }
    }

    loadInventory();
    return () => {
      isActive = false;
    };
  }, [inventoryUrl]);

  const toggleSort = (column: SortBy) => {
    if (sortBy === column) {
      setSortDir((current) => (current === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(column);
      setSortDir('desc');
    }

    setPage(1);
  };

  const resetFilters = () => {
    setCategory(ALL_CATEGORIES_LABEL);
    setStockThreshold(DEFAULT_STOCK_THRESHOLD);
    setMinPrice(DEFAULT_MIN_PRICE);
    setMaxPrice(DEFAULT_MAX_PRICE);
    setPage(1);
  };

  return {
    items,
    categories,
    loading,
    error,
    page,
    totalPages,
    totalItems,
    search,
    setSearch,
    category,
    setCategory,
    stockThreshold,
    setStockThreshold,
    minPrice,
    setMinPrice,
    maxPrice,
    setMaxPrice,
    sortBy,
    sortDir,
    setPage,
    toggleSort,
    resetFilters,
    exportToCsv: () => {
      const headers = ['SKU', 'Name', 'Category', 'Stock', 'Price'];
      const rows = items.map((item) => [
        `"${item.sku}"`,
        `"${item.name}"`,
        `"${item.category}"`,
        item.stock,
        item.price,
      ]);

      const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);

      link.setAttribute('href', url);
      link.setAttribute('download', `inventory-export-${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    },
  };
}
