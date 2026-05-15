import type { ParsedUrlQuery } from 'querystring';
import { INVENTORY } from '../lib/inventory-data';
import {
  InventoryApiResponse,
  InventoryItem,
  SORTABLE_COLUMNS,
  SortBy,
  SortDirection,
} from '../models/inventory';

const MAX_STOCK_DEFAULT = 999999;
const MIN_PRICE_DEFAULT = 0;
const MAX_PRICE_DEFAULT = 999999;
const PAGE_DEFAULT = 1;
const PAGE_SIZE_DEFAULT = 50;
const PAGE_SIZE_MAX = 100;

type NormalizedQuery = {
  page: number;
  pageSize: number;
  search: string;
  category: string;
  maxStock: number;
  minPrice: number;
  maxPrice: number;
  sortBy: SortBy;
  sortDir: SortDirection;
};

function normalizeQuery(query: ParsedUrlQuery): NormalizedQuery {
  const page = Math.max(PAGE_DEFAULT, Number(query.page ?? PAGE_DEFAULT));
  const pageSize = Math.min(PAGE_SIZE_MAX, Math.max(1, Number(query.pageSize ?? PAGE_SIZE_DEFAULT)));
  const sortBy = String(query.sortBy ?? 'name') as SortBy;
  const sortDir = String(query.sortDir ?? 'asc') as SortDirection;

  return {
    page,
    pageSize,
    search: String(query.search ?? '').trim().toLowerCase(),
    category: String(query.category ?? '').trim(),
    maxStock: Number(query.maxStock ?? MAX_STOCK_DEFAULT),
    minPrice: Number(query.minPrice ?? MIN_PRICE_DEFAULT),
    maxPrice: Number(query.maxPrice ?? MAX_PRICE_DEFAULT),
    sortBy,
    sortDir,
  };
}

function filterInventory(items: InventoryItem[], query: NormalizedQuery) {
  return items.filter((item) => {
    if (query.category && item.category !== query.category) return false;
    if (item.stock > query.maxStock) return false;
    if (item.price < query.minPrice || item.price > query.maxPrice) return false;

    if (query.search) {
      const value = `${item.name} ${item.sku} ${item.category}`.toLowerCase();
      return value.includes(query.search);
    }

    return true;
  });
}

function sortInventory(items: InventoryItem[], sortBy: SortBy, sortDir: SortDirection) {
  const sorted = [...items];

  sorted.sort((a, b) => {
    if (sortBy === 'stock' || sortBy === 'price') {
      return sortDir === 'asc' ? a[sortBy] - b[sortBy] : b[sortBy] - a[sortBy];
    }

    const compare = String(a[sortBy]).localeCompare(String(b[sortBy]));
    return sortDir === 'asc' ? compare : -compare;
  });

  return sorted;
}

export function getInventoryPayload(query: ParsedUrlQuery): InventoryApiResponse {
  const normalizedQuery = normalizeQuery(query);
  let filteredItems = filterInventory(INVENTORY, normalizedQuery);
  const total = filteredItems.length;

  if (SORTABLE_COLUMNS.includes(normalizedQuery.sortBy)) {
    filteredItems = sortInventory(filteredItems, normalizedQuery.sortBy, normalizedQuery.sortDir);
  }

  const totalPages = Math.max(1, Math.ceil(total / normalizedQuery.pageSize));
  const currentPage = Math.min(normalizedQuery.page, totalPages);
  const startIndex = (currentPage - 1) * normalizedQuery.pageSize;

  return {
    items: filteredItems.slice(startIndex, startIndex + normalizedQuery.pageSize),
    total,
    totalPages,
    categories: [...new Set(INVENTORY.map((item) => item.category))],
  };
}
