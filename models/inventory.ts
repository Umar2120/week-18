export const ALL_CATEGORIES_LABEL = 'All Categories';

export const CATEGORIES = [
  'Electronics',
  'Home & Kitchen',
  'Office Supplies',
  'Outdoor',
  'Health & Wellness',
  'Apparel',
  'Toys',
  'Automotive',
] as const;

export type Category = typeof CATEGORIES[number];

export const SORTABLE_COLUMNS = ['name', 'category', 'stock', 'price'] as const;
export type SortBy = (typeof SORTABLE_COLUMNS)[number];
export type SortDirection = 'asc' | 'desc';

export type InventoryItem = {
  sku: string;
  name: string;
  category: Category;
  stock: number;
  price: number;
};

export type InventoryApiResponse = {
  items: InventoryItem[];
  total: number;
  totalPages: number;
  categories: string[];
};

export type InventoryQueryParams = {
  page?: number;
  pageSize?: number;
  search?: string;
  category?: string;
  maxStock?: number;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: SortBy;
  sortDir?: SortDirection;
};
