import { INVENTORY } from '../lib/inventory-data';
import { AnalyticsResponse, CategoryDistribution, RestockItem } from '../models/analytics';
import { InventoryItem } from '../models/inventory';

function getCategoryDistribution(items: InventoryItem[]): CategoryDistribution[] {
  const totals: Record<string, number> = {};

  items.forEach((item) => {
    totals[item.category] = (totals[item.category] ?? 0) + item.price * item.stock;
  });

  return Object.entries(totals)
    .map(([category, value]) => ({ category, value }))
    .sort((a, b) => b.value - a.value);
}

function getRestockItems(items: InventoryItem[]): RestockItem[] {
  return [...items]
    .sort((a, b) => a.stock - b.stock || a.price - b.price)
    .slice(0, 10)
    .map((item) => ({
      sku: item.sku,
      name: item.name,
      category: item.category,
      stock: item.stock,
    }));
}

export function getAnalyticsPayload(): AnalyticsResponse {
  const totalSKUs = INVENTORY.length;
  const totalValue = INVENTORY.reduce((sum, item) => sum + item.price * item.stock, 0);
  const outOfStock = INVENTORY.filter((item) => item.stock === 0).length;
  const restockItems = getRestockItems(INVENTORY);
  const categoryDistribution = getCategoryDistribution(INVENTORY);

  return {
    totalSKUs,
    totalValue,
    outOfStock,
    restockItems,
    categoryDistribution,
  };
}
