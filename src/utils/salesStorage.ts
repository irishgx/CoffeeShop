// src/utils/salesStorage.ts
import { jsonStorage } from './jsonStorage';

export interface Sale {
  id: string;
  timestamp: string;
  amount: number;
  items: SaleItem[];
  paymentMethod: 'cash' | 'card' | 'mobile' | 'other';
  customerName?: string;
  notes?: string;
}

export interface SaleItem {
  name: string;
  quantity: number;
  unitPrice: number;
  total: number;
  category: string;
}

export interface DailyRevenue {
  date: string;
  totalRevenue: number;
  transactionCount: number;
  averageTransaction: number;
  paymentMethods: {
    cash: number;
    card: number;
    mobile: number;
    other: number;
  };
}

// Storage key
const STORAGE_KEY = 'coffee-sales';

// Generate some sample sales data for demonstration
const generateSampleSales = (): Sale[] => {
  const today = new Date();
  const sales: Sale[] = [];
  
  // Generate sales for the last 7 days
  for (let i = 0; i < 7; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    
    // Generate 5-15 sales per day
    const salesCount = Math.floor(Math.random() * 11) + 5;
    
    for (let j = 0; j < salesCount; j++) {
      const hour = Math.floor(Math.random() * 12) + 7; // 7 AM to 7 PM
      const minute = Math.floor(Math.random() * 60);
      const timestamp = new Date(date);
      timestamp.setHours(hour, minute, 0, 0);
      
      const items = generateRandomItems();
      const amount = items.reduce((sum, item) => sum + item.total, 0);
      
      sales.push({
        id: `${date.getTime()}-${j}`,
        timestamp: timestamp.toISOString(),
        amount: Math.round(amount * 100) / 100,
        items,
        paymentMethod: ['cash', 'card', 'mobile'][Math.floor(Math.random() * 3)] as 'cash' | 'card' | 'mobile',
        customerName: Math.random() > 0.7 ? `Customer ${j + 1}` : undefined,
        notes: Math.random() > 0.8 ? 'Special order' : undefined
      });
    }
  }
  
  return sales.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};

const generateRandomItems = (): SaleItem[] => {
  const menuItems = [
    { name: 'Americano', unitPrice: 3.50, category: 'Coffee' },
    { name: 'Latte', unitPrice: 4.25, category: 'Coffee' },
    { name: 'Cappuccino', unitPrice: 4.00, category: 'Coffee' },
    { name: 'Espresso', unitPrice: 2.75, category: 'Coffee' },
    { name: 'Mocha', unitPrice: 4.75, category: 'Coffee' },
    { name: 'Croissant', unitPrice: 2.50, category: 'Food' },
    { name: 'Muffin', unitPrice: 3.00, category: 'Food' },
    { name: 'Bagel', unitPrice: 2.75, category: 'Food' },
    { name: 'Tea', unitPrice: 2.25, category: 'Beverage' },
    { name: 'Hot Chocolate', unitPrice: 3.25, category: 'Beverage' }
  ];
  
  const itemCount = Math.floor(Math.random() * 3) + 1; // 1-3 items per sale
  const selectedItems = menuItems.sort(() => 0.5 - Math.random()).slice(0, itemCount);
  
  return selectedItems.map(item => ({
    ...item,
    quantity: Math.floor(Math.random() * 2) + 1, // 1-2 quantity
    total: 0 // Will be calculated
  })).map(item => ({
    ...item,
    total: item.quantity * item.unitPrice
  }));
};

// Initialize sales storage
export const salesStorage = {
  load: (): Sale[] => {
    try {
      const stored = jsonStorage.load(STORAGE_KEY);
      return stored && stored.length > 0 ? stored : generateSampleSales();
    } catch (error) {
      console.error('Failed to load sales:', error);
      return generateSampleSales();
    }
  },
  
  save: (sales: Sale[]): void => {
    try {
      jsonStorage.save(STORAGE_KEY, sales);
    } catch (error) {
      console.error('Failed to save sales:', error);
    }
  },
  
  addSale: (sale: Omit<Sale, 'id'>): Sale => {
    const sales = salesStorage.load();
    const newSale: Sale = {
      ...sale,
      id: Date.now().toString()
    };
    sales.unshift(newSale); // Add to beginning
    salesStorage.save(sales);
    return newSale;
  },
  
  getSalesForDate: (date: Date): Sale[] => {
    const sales = salesStorage.load();
    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);
    const nextDay = new Date(targetDate);
    nextDay.setDate(nextDay.getDate() + 1);
    
    return sales.filter(sale => {
      const saleDate = new Date(sale.timestamp);
      return saleDate >= targetDate && saleDate < nextDay;
    });
  },
  
  getSalesForToday: (): Sale[] => {
    return salesStorage.getSalesForDate(new Date());
  },
  
  getRevenueForDate: (date: Date): number => {
    const sales = salesStorage.getSalesForDate(date);
    return sales.reduce((total, sale) => total + sale.amount, 0);
  },
  
  getTodaysRevenue: (): number => {
    return salesStorage.getRevenueForDate(new Date());
  },
  
  getRevenueChange: (): { amount: number; percentage: number } => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    const todayRevenue = salesStorage.getRevenueForDate(today);
    const yesterdayRevenue = salesStorage.getRevenueForDate(yesterday);
    
    const amount = todayRevenue - yesterdayRevenue;
    const percentage = yesterdayRevenue > 0 ? (amount / yesterdayRevenue) * 100 : 0;
    
    return { amount, percentage };
  },
  
  getDailyRevenue: (days: number = 7): DailyRevenue[] => {
    const sales = salesStorage.load();
    const dailyData: { [key: string]: DailyRevenue } = {};
    
    // Initialize last 7 days
    for (let i = 0; i < days; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateKey = date.toISOString().split('T')[0];
      dailyData[dateKey] = {
        date: dateKey,
        totalRevenue: 0,
        transactionCount: 0,
        averageTransaction: 0,
        paymentMethods: { cash: 0, card: 0, mobile: 0, other: 0 }
      };
    }
    
    // Process sales
    sales.forEach(sale => {
      const saleDate = new Date(sale.timestamp).toISOString().split('T')[0];
      if (dailyData[saleDate]) {
        dailyData[saleDate].totalRevenue += sale.amount;
        dailyData[saleDate].transactionCount += 1;
        dailyData[saleDate].paymentMethods[sale.paymentMethod] += sale.amount;
      }
    });
    
    // Calculate averages
    Object.values(dailyData).forEach(day => {
      day.averageTransaction = day.transactionCount > 0 ? day.totalRevenue / day.transactionCount : 0;
    });
    
    return Object.values(dailyData).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }
};
