import { CATEGORIES, InventoryItem } from '../models/inventory';

const products = [
  'Wireless Headphones',
  'Bluetooth Speaker',
  'USB-C Charger',
  '4K Monitor',
  'Ergonomic Keyboard',
  'Smart Thermostat',
  'LED Flood Light',
  'Travel Mug',
  'Noise Cancelling Earbuds',
  'Portable Power Bank',
];

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateSku(index: number) {
  return `SKU-${String(index).padStart(5, '0')}`;
}

function generateInventory(count: number): InventoryItem[] {
  const data: InventoryItem[] = [];

  for (let index = 1; index <= count; index += 1) {
    const category = CATEGORIES[index % CATEGORIES.length];
    const product = products[index % products.length];
    const style = index % 3 === 0 ? 'Pro' : index % 3 === 1 ? 'Plus' : 'Standard';

    data.push({
      sku: generateSku(index),
      name: `${product} ${style}`,
      category,
      stock: randomInt(0, 500),
      price: Number((randomInt(15, 700) + Math.random()).toFixed(2)),
    });
  }

  return data;
}

export const INVENTORY = generateInventory(50000);
