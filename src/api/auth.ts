
// src/api/auth.ts
import type { User } from '../context/AuthContext.def';
import { userStorage } from '../utils/userStorage';

interface StoredUser extends User {
  password?: string; // Only for storage purposes, never expose in API responses
  createdAt: string;
  updatedAt: string;
}

const simulateDelay = (ms: number) => new Promise(res => setTimeout(res, ms));

// --- Rate Limiting Simulation ---
const failedLoginAttempts: { [username: string]: number } = {};
const lockoutTimes: { [username: string]: number } = {}; // Timestamp when lockout ends
const MAX_ATTEMPTS = 3;
const LOCKOUT_DURATION = 60 * 1000; // 1 minute

const checkRateLimit = (username: string): boolean => {
  const now = Date.now();
  if (lockoutTimes[username] && lockoutTimes[username] > now) {
    throw new Error(`Account locked. Try again in ${Math.ceil((lockoutTimes[username] - now) / 1000)} seconds.`);
  }
  return true;
};

const recordFailedAttempt = (username: string) => {
  failedLoginAttempts[username] = (failedLoginAttempts[username] || 0) + 1;
  if (failedLoginAttempts[username] >= MAX_ATTEMPTS) {
    lockoutTimes[username] = Date.now() + LOCKOUT_DURATION;
    delete failedLoginAttempts[username]; // Reset attempts after lockout
  }
};

const resetFailedAttempts = (username: string) => {
  delete failedLoginAttempts[username];
  delete lockoutTimes[username];
};

// --- Auth API Functions ---
export const loginApi = async (email: string, password: string): Promise<User> => {
  await simulateDelay(1000);
  checkRateLimit(email);

  const user = userStorage.findByEmail(email);

  if (!user) {
    recordFailedAttempt(email);
    throw new Error('User not found.');
  }

  if (user.password !== password) {
    recordFailedAttempt(email);
    throw new Error('Incorrect password.');
  }

  resetFailedAttempts(email);
  return { 
    id: user.id, 
    username: user.username, 
    email: user.email, 
    role: user.role,
    firstName: user.firstName,
    lastName: user.lastName,
    phoneNumber: user.phoneNumber
  };
};

export const registerApi = async (email: string, password: string, firstName?: string, lastName?: string, phoneNumber?: string): Promise<User> => {
  await simulateDelay(1000);

  if (userStorage.emailExists(email)) {
    throw new Error('Email already registered.');
  }

  // Generate username from email (part before @)
  const username = email.split('@')[0];
  const newUser = userStorage.add({
    username, 
    email, 
    role: 'customer', 
    password,
    firstName,
    lastName,
    phoneNumber
  });
  
  return { 
    id: newUser.id, 
    username: newUser.username, 
    email: newUser.email, 
    role: newUser.role,
    firstName: newUser.firstName,
    lastName: newUser.lastName,
    phoneNumber: newUser.phoneNumber
  };
};

export const createEmployeeAccountApi = async (email: string, password: string, role: 'employee' | 'manager' | 'barista' | 'roaster', firstName?: string, lastName?: string): Promise<User> => {
  await simulateDelay(1000);

  if (userStorage.emailExists(email)) {
    throw new Error('Email already registered.');
  }

  // Generate username from email (part before @)
  const username = email.split('@')[0];
  const newUser = userStorage.add({
    username,
    email,
    role,
    password,
    firstName,
    lastName
  });
  
  return { 
    id: newUser.id, 
    username: newUser.username, 
    email: newUser.email, 
    role: newUser.role,
    firstName: newUser.firstName,
    lastName: newUser.lastName
  };
};

export const requestPasswordResetApi = async (email: string): Promise<string> => {
  await simulateDelay(1000);
  const user = userStorage.findByEmail(email);
  if (!user) {
    throw new Error('No account found with that email address.');
  }
  // In a real app, generate a token and send an email
  console.log(`[MOCK API] Password reset requested for ${email}. Token: 123456`);
  return 'Password reset email sent.';
};

export const resetPasswordApi = async (email: string, token: string, newPassword: string): Promise<string> => {
  await simulateDelay(1000);
  const user = userStorage.findByEmail(email);
  if (!user) {
    throw new Error('Invalid email or token.');
  }
  if (token !== '123456') { // Mock token check
    throw new Error('Invalid or expired token.');
  }
  userStorage.update(user.id, { password: newPassword });
  console.log(`[MOCK API] Password for ${email} reset successfully.`);
  return 'Password reset successfully.';
};

export const changePasswordApi = async (email: string, currentPassword: string, newPassword: string): Promise<string> => {
  await simulateDelay(1000);
  const user = userStorage.findByEmail(email);
  if (!user) {
    throw new Error('User not found.');
  }
  if (user.password !== currentPassword) {
    throw new Error('Current password is incorrect.');
  }
  userStorage.update(user.id, { password: newPassword });
  console.log(`[MOCK API] Password for ${email} changed successfully.`);
  return 'Password changed successfully.';
};
