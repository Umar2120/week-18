export type CategoryDistribution = {
  category: string;
  value: number;
};

export type RestockItem = {
  sku: string;
  name: string;
  category: string;
  stock: number;
};

export type AnalyticsResponse = {
  totalSKUs: number;
  totalValue: number;
  outOfStock: number;
  restockItems: RestockItem[];
  categoryDistribution: CategoryDistribution[];
};
