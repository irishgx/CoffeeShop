
// src/api/auth.ts
import type { User } from '../context/AuthContext.def';

interface MockUser extends User {
  password?: string; // Only for mock purposes, never store in real app
}

const mockUsers: MockUser[] = [
  { id: '1', username: 'owner', email: 'owner@example.com', role: 'owner', password: 'password' },
  { id: '2', username: 'employee', email: 'employee@example.com', role: 'employee', password: 'password' },
  { id: '3', username: 'customer', email: 'customer@example.com', role: 'customer', password: 'password' },
];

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

// --- Mock Auth API Functions ---
export const loginApi = async (emailOrUsername: string, password: string): Promise<User> => {
  await simulateDelay(1000);
  checkRateLimit(emailOrUsername);

  const user = mockUsers.find(u => u.username === emailOrUsername || u.email === emailOrUsername);

  if (!user) {
    recordFailedAttempt(emailOrUsername);
    throw new Error('User not found.');
  }

  if (user.password !== password) {
    recordFailedAttempt(emailOrUsername);
    throw new Error('Incorrect password.');
  }

  resetFailedAttempts(emailOrUsername);
  return { id: user.id, username: user.username, email: user.email, role: user.role };
};

export const registerApi = async (username: string, email: string): Promise<User> => {
  await simulateDelay(1000);

  if (mockUsers.some(u => u.username === username)) {
    throw new Error('Username already taken.');
  }
  if (mockUsers.some(u => u.email === email)) {
    throw new Error('Email already registered.');
  }

  const newUser: MockUser = { id: String(Date.now()), username, email, role: 'customer', password: 'password' }; // Default password for mock
  mockUsers.push(newUser);
  return { id: newUser.id, username: newUser.username, email: newUser.email, role: newUser.role };
};

export const requestPasswordResetApi = async (email: string): Promise<string> => {
  await simulateDelay(1000);
  const user = mockUsers.find(u => u.email === email);
  if (!user) {
    throw new Error('No account found with that email address.');
  }
  // In a real app, generate a token and send an email
  console.log(`[MOCK API] Password reset requested for ${email}. Token: 123456`);
  return 'Password reset email sent.';
};

export const resetPasswordApi = async (email: string, token: string, newPassword: string): Promise<string> => {
  await simulateDelay(1000);
  const user = mockUsers.find(u => u.email === email);
  if (!user) {
    throw new Error('Invalid email or token.');
  }
  if (token !== '123456') { // Mock token check
    throw new Error('Invalid or expired token.');
  }
  user.password = newPassword; // Update mock user password
  console.log(`[MOCK API] Password for ${email} reset successfully.`);
  return 'Password reset successfully.';
};
