import { SortBy, SortDirection } from '../models/inventory';

export const INVENTORY_API_PATH = '/api/inventory';
export const ANALYTICS_API_PATH = '/api/analytics';

export type InventoryClientQuery = {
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

export function createInventoryQuery(params: InventoryClientQuery) {
  const searchParams = new URLSearchParams();

  searchParams.set('page', String(params.page));
  searchParams.set('pageSize', String(params.pageSize));

  if (params.search) searchParams.set('search', params.search);
  if (params.category) searchParams.set('category', params.category);

  searchParams.set('maxStock', String(params.maxStock));
  searchParams.set('minPrice', String(params.minPrice));
  searchParams.set('maxPrice', String(params.maxPrice));
  searchParams.set('sortBy', params.sortBy);
  searchParams.set('sortDir', params.sortDir);

  return `${INVENTORY_API_PATH}?${searchParams.toString()}`;
}
