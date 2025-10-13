import React, { useState, useEffect, useCallback } from 'react';
import { Bell, X, CheckCircle, AlertCircle, Info, Calendar, MessageSquare, Clock } from 'lucide-react';
import { eventsStorage, type CoffeeEvent } from '../utils/eventsStorage';
import { quoteStorage, type QuoteRequest } from '../utils/quoteStorage';

export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  actionUrl?: string;
  category: 'event' | 'quote' | 'system';
}

interface NotificationSystemProps {
  className?: string;
}

const NotificationSystem: React.FC<NotificationSystemProps> = ({ className = '' }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Load notifications from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('coffee_shop_notifications');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setNotifications(parsed.map((n: any) => ({
          ...n,
          timestamp: new Date(n.timestamp)
        })));
      } catch (error) {
        console.error('Failed to load notifications:', error);
      }
    }
  }, []);

  // Save notifications to localStorage
  const saveNotifications = useCallback((newNotifications: Notification[]) => {
    setNotifications(newNotifications);
    localStorage.setItem('coffee_shop_notifications', JSON.stringify(newNotifications));
  }, []);

  // Update unread count
  useEffect(() => {
    const unread = notifications.filter(n => !n.read).length;
    setUnreadCount(unread);
  }, [notifications]);

  // Check for upcoming events
  const checkUpcomingEvents = useCallback(() => {
    const events = eventsStorage.load();
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const upcomingEvents = events.filter(event => {
      const eventDate = new Date(event.start);
      return eventDate >= now && eventDate <= nextWeek;
    });

    upcomingEvents.forEach(event => {
      const eventDate = new Date(event.start);
      const timeUntil = eventDate.getTime() - now.getTime();
      const hoursUntil = timeUntil / (1000 * 60 * 60);

      // Check if notification already exists
      const existingNotification = notifications.find(n => 
        n.category === 'event' && 
        n.message.includes(event.title) &&
        n.timestamp.getTime() > now.getTime() - 24 * 60 * 60 * 1000 // Within last 24 hours
      );

      if (!existingNotification) {
        let notification: Notification;
        
        if (hoursUntil <= 24) {
          notification = {
            id: `event-reminder-${event.id}-${Date.now()}`,
            type: 'warning',
            title: 'Event Reminder',
            message: `"${event.title}" is coming up ${hoursUntil <= 1 ? 'in less than an hour' : `in ${Math.round(hoursUntil)} hours`}`,
            timestamp: new Date(),
            read: false,
            category: 'event',
            actionUrl: '/company-dashboard?tab=operations&subTab=events'
          };
        } else {
          notification = {
            id: `event-upcoming-${event.id}-${Date.now()}`,
            type: 'info',
            title: 'Upcoming Event',
            message: `"${event.title}" is scheduled for ${eventDate.toLocaleDateString()}`,
            timestamp: new Date(),
            read: false,
            category: 'event',
            actionUrl: '/company-dashboard?tab=operations&subTab=events'
          };
        }

        const newNotifications = [...notifications, notification];
        saveNotifications(newNotifications);
      }
    });
  }, [notifications, saveNotifications]);

  // Check for pending quotes
  const checkPendingQuotes = useCallback(() => {
    const quotes = quoteStorage.load();
    const pendingQuotes = quotes.filter(quote => quote.status === 'pending');
    
    if (pendingQuotes.length > 0) {
      const existingNotification = notifications.find(n => 
        n.category === 'quote' && 
        n.title === 'Pending Quotes' &&
        n.timestamp.getTime() > new Date().getTime() - 24 * 60 * 60 * 1000
      );

      if (!existingNotification) {
        const notification: Notification = {
          id: `pending-quotes-${Date.now()}`,
          type: 'info',
          title: 'Pending Quotes',
          message: `You have ${pendingQuotes.length} pending quote${pendingQuotes.length > 1 ? 's' : ''} that need attention`,
          timestamp: new Date(),
          read: false,
          category: 'quote',
          actionUrl: '/company-dashboard?tab=operations&subTab=quotes'
        };

        const newNotifications = [...notifications, notification];
        saveNotifications(newNotifications);
      }
    }
  }, [notifications, saveNotifications]);

  // Check for overdue quotes
  const checkOverdueQuotes = useCallback(() => {
    const quotes = quoteStorage.load();
    const now = new Date();
    const overdueQuotes = quotes.filter(quote => {
      if (quote.status !== 'pending') return false;
      const createdDate = new Date(quote.createdAt);
      const daysSinceCreated = (now.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24);
      return daysSinceCreated >= 7; // 7 days old
    });

    if (overdueQuotes.length > 0) {
      const existingNotification = notifications.find(n => 
        n.category === 'quote' && 
        n.title === 'Overdue Quotes' &&
        n.timestamp.getTime() > new Date().getTime() - 24 * 60 * 60 * 1000
      );

      if (!existingNotification) {
        const notification: Notification = {
          id: `overdue-quotes-${Date.now()}`,
          type: 'warning',
          title: 'Overdue Quotes',
          message: `You have ${overdueQuotes.length} quote${overdueQuotes.length > 1 ? 's' : ''} that have been pending for over a week`,
          timestamp: new Date(),
          read: false,
          category: 'quote',
          actionUrl: '/company-dashboard?tab=operations&subTab=quotes'
        };

        const newNotifications = [...notifications, notification];
        saveNotifications(newNotifications);
      }
    }
  }, [notifications, saveNotifications]);

  // Run checks periodically
  useEffect(() => {
    const interval = setInterval(() => {
      checkUpcomingEvents();
      checkPendingQuotes();
      checkOverdueQuotes();
    }, 60000); // Check every minute

    // Run immediately
    checkUpcomingEvents();
    checkPendingQuotes();
    checkOverdueQuotes();

    return () => clearInterval(interval);
  }, [checkUpcomingEvents, checkPendingQuotes, checkOverdueQuotes]);

  const markAsRead = (id: string) => {
    const updatedNotifications = notifications.map(n => 
      n.id === id ? { ...n, read: true } : n
    );
    saveNotifications(updatedNotifications);
  };

  const markAllAsRead = () => {
    const updatedNotifications = notifications.map(n => ({ ...n, read: true }));
    saveNotifications(updatedNotifications);
  };

  const deleteNotification = (id: string) => {
    const updatedNotifications = notifications.filter(n => n.id !== id);
    saveNotifications(updatedNotifications);
  };

  const clearAllNotifications = () => {
    saveNotifications([]);
  };

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'warning':
        return <AlertCircle className="h-5 w-5 text-yellow-500" />;
      case 'error':
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Info className="h-5 w-5 text-blue-500" />;
    }
  };

  const getCategoryIcon = (category: Notification['category']) => {
    switch (category) {
      case 'event':
        return <Calendar className="h-4 w-4" />;
      case 'quote':
        return <MessageSquare className="h-4 w-4" />;
      default:
        return <Info className="h-4 w-4" />;
    }
  };

  const formatTimestamp = (timestamp: Date) => {
    const now = new Date();
    const diff = now.getTime() - timestamp.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  return (
    <div className={`relative ${className}`}>
      {/* Notification Bell */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-muted-foreground hover:text-foreground transition-colors"
      >
        <Bell className="h-6 w-6" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Notification Dropdown */}
      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-80 bg-card border border-muted-foreground/20 rounded-lg shadow-lg z-50">
          <div className="p-4 border-b border-muted-foreground/20">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-card-foreground">Notifications</h3>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="text-sm text-primary hover:text-primary/80"
                  >
                    Mark all read
                  </button>
                )}
                <button
                  onClick={clearAllNotifications}
                  className="text-sm text-muted-foreground hover:text-foreground"
                >
                  Clear all
                </button>
              </div>
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                <Bell className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No notifications</p>
              </div>
            ) : (
              <div className="divide-y divide-muted-foreground/20">
                {notifications
                  .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
                  .map((notification) => (
                    <div
                      key={notification.id}
                      className={`p-4 hover:bg-muted/50 transition-colors ${
                        !notification.read ? 'bg-muted/30' : ''
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 mt-1">
                          {getNotificationIcon(notification.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="text-sm font-medium text-card-foreground">
                              {notification.title}
                            </h4>
                            <div className="flex items-center gap-1 text-muted-foreground">
                              {getCategoryIcon(notification.category)}
                            </div>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">
                            {notification.message}
                          </p>
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-muted-foreground">
                              {formatTimestamp(notification.timestamp)}
                            </span>
                            <div className="flex items-center gap-1">
                              {!notification.read && (
                                <button
                                  onClick={() => markAsRead(notification.id)}
                                  className="text-xs text-primary hover:text-primary/80"
                                >
                                  Mark read
                                </button>
                              )}
                              <button
                                onClick={() => deleteNotification(notification.id)}
                                className="text-xs text-muted-foreground hover:text-foreground"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Click outside to close */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
};

export default NotificationSystem;
