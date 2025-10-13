// Customer Storage Utility for persistent customer data storage
import { jsonStorage } from './jsonStorage';
import type { Customer } from '../types';

const STORAGE_KEY = 'coffee_shop_customers';

// Generate sample customers
const generateSampleCustomers = (): Customer[] => {
  return [
    {
      id: 'c1',
      firstName: 'Sarah',
      lastName: 'Johnson',
      email: 'sarah.johnson@email.com',
      phoneNumber: '(555) 123-4567',
      registrationDate: '2024-01-15T10:30:00Z',
      lastLoginDate: '2024-12-15T14:22:00Z',
      totalOrders: 23,
      totalSpent: 187.50,
      status: 'active',
      notes: 'Prefers oat milk, regular customer'
    },
    {
      id: 'c2',
      firstName: 'Michael',
      lastName: 'Chen',
      email: 'michael.chen@email.com',
      phoneNumber: '(555) 234-5678',
      registrationDate: '2024-02-03T09:15:00Z',
      lastLoginDate: '2024-12-14T16:45:00Z',
      totalOrders: 15,
      totalSpent: 142.75,
      status: 'active',
      notes: 'Likes dark roast, orders weekly'
    },
    {
      id: 'c3',
      firstName: 'Emily',
      lastName: 'Rodriguez',
      email: 'emily.rodriguez@email.com',
      phoneNumber: '(555) 345-6789',
      registrationDate: '2024-03-10T11:20:00Z',
      lastLoginDate: '2024-12-10T12:30:00Z',
      totalOrders: 8,
      totalSpent: 89.25,
      status: 'active'
    },
    {
      id: 'c4',
      firstName: 'David',
      lastName: 'Thompson',
      email: 'david.thompson@email.com',
      phoneNumber: '(555) 456-7890',
      registrationDate: '2024-01-28T14:45:00Z',
      lastLoginDate: '2024-11-20T10:15:00Z',
      totalOrders: 12,
      totalSpent: 156.80,
      status: 'inactive',
      notes: 'Haven\'t seen in a while, might need follow-up'
    },
    {
      id: 'c5',
      firstName: 'Lisa',
      lastName: 'Anderson',
      email: 'lisa.anderson@email.com',
      phoneNumber: '(555) 567-8901',
      registrationDate: '2024-04-05T08:30:00Z',
      lastLoginDate: '2024-12-15T09:45:00Z',
      totalOrders: 31,
      totalSpent: 298.40,
      status: 'active',
      notes: 'VIP customer, always orders large drinks'
    }
  ];
};

// Customer storage functions
export const customerStorage = {
  // Load customers from localStorage
  load: (): Customer[] => {
    try {
      const stored = jsonStorage.load(STORAGE_KEY);
      return stored && stored.length > 0 ? stored : generateSampleCustomers();
    } catch (error) {
      console.error('Failed to load customers:', error);
      return generateSampleCustomers();
    }
  },

  // Save customers to localStorage
  save: (customers: Customer[]): void => {
    try {
      jsonStorage.save(STORAGE_KEY, customers);
    } catch (error) {
      console.error('Failed to save customers:', error);
    }
  },

  // Add a new customer
  add: (customer: Omit<Customer, 'id' | 'registrationDate' | 'totalOrders' | 'totalSpent'>): Customer => {
    const customers = customerStorage.load();
    const newCustomer: Customer = {
      ...customer,
      id: `c${Date.now()}`,
      registrationDate: new Date().toISOString(),
      totalOrders: 0,
      totalSpent: 0,
      status: 'active'
    };
    customers.push(newCustomer);
    customerStorage.save(customers);
    return newCustomer;
  },

  // Update an existing customer
  update: (id: string, updates: Partial<Customer>): Customer => {
    const customers = customerStorage.load();
    const index = customers.findIndex(customer => customer.id === id);
    if (index === -1) throw new Error('Customer not found');
    
    const updatedCustomer = { ...customers[index], ...updates };
    customers[index] = updatedCustomer;
    customerStorage.save(customers);
    return updatedCustomer;
  },

  // Delete a customer
  delete: (id: string): void => {
    const customers = customerStorage.load();
    const filteredCustomers = customers.filter(customer => customer.id !== id);
    customerStorage.save(filteredCustomers);
  },

  // Get customer by ID
  getById: (id: string): Customer | undefined => {
    const customers = customerStorage.load();
    return customers.find(customer => customer.id === id);
  },

  // Get customer by email
  getByEmail: (email: string): Customer | undefined => {
    const customers = customerStorage.load();
    return customers.find(customer => customer.email === email);
  },

  // Search customers
  search: (query: string): Customer[] => {
    const customers = customerStorage.load();
    const searchTerm = query.toLowerCase();
    return customers.filter(customer =>
      customer.firstName.toLowerCase().includes(searchTerm) ||
      customer.lastName.toLowerCase().includes(searchTerm) ||
      customer.email.toLowerCase().includes(searchTerm) ||
      customer.phoneNumber?.toLowerCase().includes(searchTerm)
    );
  },

  // Get customers by status
  getByStatus: (status: Customer['status']): Customer[] => {
    const customers = customerStorage.load();
    return customers.filter(customer => customer.status === status);
  },

  // Get top customers by spending
  getTopCustomers: (limit: number = 10): Customer[] => {
    const customers = customerStorage.load();
    return customers
      .sort((a, b) => b.totalSpent - a.totalSpent)
      .slice(0, limit);
  },

  // Get recent customers
  getRecentCustomers: (limit: number = 10): Customer[] => {
    const customers = customerStorage.load();
    return customers
      .sort((a, b) => new Date(b.registrationDate).getTime() - new Date(a.registrationDate).getTime())
      .slice(0, limit);
  },

  // Update customer stats (called when they make a purchase)
  updateCustomerStats: (email: string, orderAmount: number): void => {
    const customer = customerStorage.getByEmail(email);
    if (customer) {
      customerStorage.update(customer.id, {
        totalOrders: customer.totalOrders + 1,
        totalSpent: customer.totalSpent + orderAmount,
        lastLoginDate: new Date().toISOString()
      });
    }
  }
};
