// src/utils/userStorage.ts
import { jsonStorage } from './jsonStorage';
import type { User } from '../context/AuthContext.def';

const STORAGE_KEY = 'coffee-shop-users';

interface StoredUser extends User {
  password?: string; // Only for storage purposes, never expose in API responses
  createdAt: string;
  updatedAt: string;
}

// Generate initial users for first-time setup
const generateInitialUsers = (): StoredUser[] => [
  {
    id: '1',
    username: 'owner',
    email: 'owner@example.com',
    role: 'owner',
    password: 'password',
    firstName: 'Owner',
    lastName: 'User',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: '2',
    username: 'employee',
    email: 'employee@example.com',
    role: 'employee',
    password: 'password',
    firstName: 'Employee',
    lastName: 'User',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: '3',
    username: 'customer',
    email: 'customer@example.com',
    role: 'customer',
    password: 'password',
    firstName: 'Customer',
    lastName: 'User',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

// User storage functions
export const userStorage = {
  // Load users from localStorage
  load: (): StoredUser[] => {
    try {
      const stored = jsonStorage.load(STORAGE_KEY, []);
      return stored && stored.length > 0 ? stored : generateInitialUsers();
    } catch (error) {
      console.error('Failed to load users:', error);
      return generateInitialUsers();
    }
  },

  // Save users to localStorage
  save: (users: StoredUser[]): void => {
    try {
      jsonStorage.save(STORAGE_KEY, users);
    } catch (error) {
      console.error('Failed to save users:', error);
    }
  },

  // Add a new user
  add: (user: Omit<StoredUser, 'id' | 'createdAt' | 'updatedAt'>): StoredUser => {
    const users = userStorage.load();
    const newUser: StoredUser = {
      ...user,
      id: `user-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    users.push(newUser);
    userStorage.save(users);
    return newUser;
  },

  // Update an existing user
  update: (id: string, updates: Partial<StoredUser>): StoredUser => {
    const users = userStorage.load();
    const index = users.findIndex(user => user.id === id);
    if (index === -1) throw new Error('User not found');
    
    const updatedUser = { 
      ...users[index], 
      ...updates,
      updatedAt: new Date().toISOString()
    };
    users[index] = updatedUser;
    userStorage.save(users);
    return updatedUser;
  },

  // Delete a user
  delete: (id: string): void => {
    const users = userStorage.load();
    const filteredUsers = users.filter(user => user.id !== id);
    userStorage.save(filteredUsers);
  },

  // Find user by ID
  findById: (id: string): StoredUser | undefined => {
    const users = userStorage.load();
    return users.find(user => user.id === id);
  },

  // Find user by email
  findByEmail: (email: string): StoredUser | undefined => {
    const users = userStorage.load();
    return users.find(user => user.email === email);
  },

  // Find user by username
  findByUsername: (username: string): StoredUser | undefined => {
    const users = userStorage.load();
    return users.find(user => user.username === username);
  },

  // Get all users
  getAll: (): StoredUser[] => {
    return userStorage.load();
  },

  // Get users by role
  getByRole: (role: string): StoredUser[] => {
    const users = userStorage.load();
    return users.filter(user => user.role === role);
  },

  // Check if email exists
  emailExists: (email: string): boolean => {
    return userStorage.findByEmail(email) !== undefined;
  },

  // Check if username exists
  usernameExists: (username: string): boolean => {
    return userStorage.findByUsername(username) !== undefined;
  },

  // Export users data (for backup)
  export: (): string => {
    const users = userStorage.load();
    return JSON.stringify(users, null, 2);
  },

  // Import users data (for restore)
  import: (data: string): void => {
    try {
      const users = JSON.parse(data);
      if (Array.isArray(users)) {
        userStorage.save(users);
      } else {
        throw new Error('Invalid data format');
      }
    } catch (error) {
      console.error('Failed to import users:', error);
      throw new Error('Invalid JSON data');
    }
  },

  // Clear all users (reset to initial state)
  reset: (): void => {
    const initialUsers = generateInitialUsers();
    userStorage.save(initialUsers);
  }
};
