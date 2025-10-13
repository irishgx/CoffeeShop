/**
 * Utility functions for time-related operations
 */

/**
 * Calculate a human-readable time difference from now
 * @param date - The date to compare against now
 * @returns A string like "2h ago", "5m ago", "Just now", etc.
 */
export function getTimeAgo(date: Date): string {
  const now = new Date();
  const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
  
  if (diffInMinutes < 1) return 'Just now';
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
  return `${Math.floor(diffInMinutes / 1440)}d ago`;
}
