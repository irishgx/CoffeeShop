// src/utils/userDebug.ts
// Debug utilities for user persistence testing

import { userStorage } from './userStorage';

// Debug utilities for testing user persistence
export const userDebug = {
  // Get all users (for debugging)
  getAllUsers: () => {
    const users = userStorage.getAll();
    console.log('All users:', users);
    return users;
  },

  // Get user by email (for debugging)
  getUserByEmail: (email: string) => {
    const user = userStorage.findByEmail(email);
    console.log(`User with email ${email}:`, user);
    return user;
  },

  // Check if user exists (for debugging)
  userExists: (email: string) => {
    const exists = userStorage.emailExists(email);
    console.log(`User ${email} exists:`, exists);
    return exists;
  },

  // Get user count (for debugging)
  getUserCount: () => {
    const users = userStorage.getAll();
    console.log(`Total users: ${users.length}`);
    return users.length;
  },

  // Export user data (for debugging)
  exportUsers: () => {
    const data = userStorage.export();
    console.log('Exported user data:', data);
    return data;
  },

  // Clear all users (for testing)
  clearAllUsers: () => {
    userStorage.reset();
    console.log('All users cleared, reset to defaults');
  },

  // Test user creation (for debugging)
  createTestUser: (email: string = 'test@example.com') => {
    try {
      const user = userStorage.add({
        username: email.split('@')[0],
        email,
        role: 'customer',
        password: 'testpassword',
        firstName: 'Test',
        lastName: 'User'
      });
      console.log('Test user created:', user);
      return user;
    } catch (error) {
      console.error('Failed to create test user:', error);
      return null;
    }
  },

  // Check localStorage directly (for debugging)
  checkLocalStorage: () => {
    const usersData = localStorage.getItem('coffee-shop-users');
    console.log('Raw localStorage data:', usersData);
    return usersData;
  },

  // Print user statistics
  printStats: () => {
    const users = userStorage.getAll();
    const roles = users.reduce((acc, user) => {
      acc[user.role] = (acc[user.role] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    console.log('=== User Statistics ===');
    console.log(`Total users: ${users.length}`);
    console.log('Users by role:', roles);
    console.log('======================');
  }
};

// Make debug utilities available globally in development
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  (window as any).userDebug = userDebug;
  console.log('User debug utilities available as window.userDebug');
}
