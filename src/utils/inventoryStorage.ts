// src/utils/inventoryStorage.ts
import { jsonStorage } from './jsonStorage';

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  currentStock: number;
  minStock: number;
  maxStock: number;
  unit: string;
  costPerUnit: number;
  lastUpdated: string;
  supplier?: string;
  notes?: string;
}

export interface LowStockItem extends InventoryItem {
  daysUntilEmpty: number;
  urgency: 'low' | 'medium' | 'high' | 'critical';
}

// Default inventory items for a coffee shop
const defaultInventory: InventoryItem[] = [
  {
    id: '1',
    name: 'Coffee Beans (Dark Roast)',
    category: 'Coffee',
    currentStock: 15,
    minStock: 20,
    maxStock: 100,
    unit: 'lbs',
    costPerUnit: 12.50,
    lastUpdated: new Date().toISOString(),
    supplier: 'Local Roaster Co.',
    notes: 'Premium dark roast blend'
  },
  {
    id: '2',
    name: 'Oat Milk',
    category: 'Dairy Alternatives',
    currentStock: 8,
    minStock: 15,
    maxStock: 50,
    unit: 'cartons',
    costPerUnit: 3.25,
    lastUpdated: new Date().toISOString(),
    supplier: 'Oatly',
    notes: 'Barista edition'
  },
  {
    id: '3',
    name: 'Paper Cups (12oz)',
    category: 'Disposables',
    currentStock: 200,
    minStock: 100,
    maxStock: 1000,
    unit: 'cups',
    costPerUnit: 0.15,
    lastUpdated: new Date().toISOString(),
    supplier: 'EcoCups Inc.',
    notes: 'Compostable cups'
  },
  {
    id: '4',
    name: 'Vanilla Syrup',
    category: 'Syrups',
    currentStock: 3,
    minStock: 10,
    maxStock: 30,
    unit: 'bottles',
    costPerUnit: 8.99,
    lastUpdated: new Date().toISOString(),
    supplier: 'Monin',
    notes: 'Sugar-free option available'
  },
  {
    id: '5',
    name: 'Pastries (Croissants)',
    category: 'Food',
    currentStock: 12,
    minStock: 20,
    maxStock: 50,
    unit: 'pieces',
    costPerUnit: 2.50,
    lastUpdated: new Date().toISOString(),
    supplier: 'Local Bakery',
    notes: 'Fresh daily delivery'
  }
];

// Storage key
const STORAGE_KEY = 'coffee-inventory';

// Initialize inventory storage
export const inventoryStorage = {
  load: (): InventoryItem[] => {
    try {
      const stored = jsonStorage.load(STORAGE_KEY);
      return stored && stored.length > 0 ? stored : defaultInventory;
    } catch (error) {
      console.error('Failed to load inventory:', error);
      return defaultInventory;
    }
  },
  
  save: (items: InventoryItem[]): void => {
    try {
      jsonStorage.save(STORAGE_KEY, items);
    } catch (error) {
      console.error('Failed to save inventory:', error);
    }
  },
  
  addItem: (item: Omit<InventoryItem, 'id' | 'lastUpdated'>): InventoryItem => {
    const items = inventoryStorage.load();
    const newItem: InventoryItem = {
      ...item,
      id: Date.now().toString(),
      lastUpdated: new Date().toISOString()
    };
    items.push(newItem);
    inventoryStorage.save(items);
    return newItem;
  },
  
  updateItem: (id: string, updates: Partial<InventoryItem>): InventoryItem | null => {
    const items = inventoryStorage.load();
    const index = items.findIndex(item => item.id === id);
    if (index === -1) return null;
    
    items[index] = {
      ...items[index],
      ...updates,
      lastUpdated: new Date().toISOString()
    };
    inventoryStorage.save(items);
    return items[index];
  },
  
  deleteItem: (id: string): boolean => {
    const items = inventoryStorage.load();
    const filtered = items.filter(item => item.id !== id);
    if (filtered.length === items.length) return false;
    
    inventoryStorage.save(filtered);
    return true;
  }
};

// Helper functions
export const getLowStockItems = (items: InventoryItem[]): LowStockItem[] => {
  return items
    .filter(item => item.currentStock <= item.minStock)
    .map(item => {
      const daysUntilEmpty = Math.ceil(item.currentStock / 2); // Assume 2 units used per day
      let urgency: 'low' | 'medium' | 'high' | 'critical' = 'low';
      
      if (item.currentStock === 0) urgency = 'critical';
      else if (item.currentStock <= item.minStock * 0.25) urgency = 'high';
      else if (item.currentStock <= item.minStock * 0.5) urgency = 'medium';
      
      return {
        ...item,
        daysUntilEmpty,
        urgency
      };
    })
    .sort((a, b) => {
      const urgencyOrder = { critical: 0, high: 1, medium: 2, low: 3 };
      return urgencyOrder[a.urgency] - urgencyOrder[b.urgency];
    });
};

export const getInventoryValue = (items: InventoryItem[]): number => {
  return items.reduce((total, item) => total + (item.currentStock * item.costPerUnit), 0);
};

export const getLowStockCount = (items: InventoryItem[]): number => {
  return getLowStockItems(items).length;
};
