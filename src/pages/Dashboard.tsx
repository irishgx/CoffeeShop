// src/pages/CompanyDashboard.tsx
import React, { useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Calendar, DollarSign, Users, Coffee, BarChart3, Database, Receipt, TrendingUp, MessageSquare, ShoppingCart, CreditCard } from 'lucide-react';
import EventManagement from '../components/EventManagement';
import ManageEmployees from '../components/ManageEmployees';
import { EmployeeSchedule } from '../components/schedule/EmployeeSchedule';
import { DataManagement } from '../components/DataManagement';
import AnalyticsOverview from '../components/AnalyticsOverview';
import InventoryManagement from '../components/InventoryManagement';
import SalesManagement from '../components/SalesManagement';
import UnifiedUserManagement from '../components/UnifiedUserManagement';
import CRMDashboard from '../components/CRMDashboard';
import CustomerAnalytics from '../components/CustomerAnalytics';
import CustomerCommunication from '../components/CustomerCommunication';
import POSSystem from '../components/POSSystem';
import POSDashboard from '../components/POSDashboard';
import OrderManagement from '../components/OrderManagement';
import NotificationSystem from '../components/NotificationSystem';
import { employeeStorage } from '../utils/jsonStorage';
import { eventsStorage } from '../utils/eventsStorage';
import { getTimeAgo } from '../utils/time';
import { shiftStorage, getStaffOnDutyCount, getAvailableStaffCount } from '../utils/shiftStorage';
import type { Shift } from '../utils/shiftStorage';
import { inventoryStorage, getLowStockCount, type InventoryItem } from '../utils/inventoryStorage';
import { salesStorage, type Sale } from '../utils/salesStorage';
import { customerStorage } from '../utils/customerStorage';

type Employee = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'owner' | 'manager' | 'barista' | 'roaster';
  onDuty: boolean;
  color: string;
};

type CoffeeEvent = {
  id: string;
  title: string;
  start: string;
  end: string;
  description?: string;
};

type Metric = {
  name: string;
  value: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
  change?: string;
  changeType?: 'increase' | 'decrease' | 'neutral';
};

type EventRow = {
  id: number | string;
  name: string;
  // use ISO date strings so they can be reliably parsed & formatted
  dateISO: string;
  time?: string; // optional fallback
  status: 'Upcoming' | 'Completed' | 'Cancelled' | string;
  guests: number;
};


const formatDate = (iso: string) => {
  try {
    const dt = new Date(iso);
    // Format like "Nov 15, 2023" — user locale aware
    return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(dt);
  } catch {
    return iso;
  }
};

const formatTime = (iso: string) => {
  try {
    const dt = new Date(iso);
    return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: 'numeric' }).format(dt);
  } catch {
    return '';
  }
};

const CompanyDashboard: React.FC = () => {
  const { state } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'operations' | 'customers' | 'analytics' | 'pos' | 'data'>('overview');
  const [activeSubTab, setActiveSubTab] = useState<string>('');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [events, setEvents] = useState<CoffeeEvent[]>([]);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [newOrderNotification, setNewOrderNotification] = useState<{ orderId: string; timestamp: string } | null>(null);

  // Listen for new order notifications
  useEffect(() => {
    const handleNewOrder = (event: CustomEvent) => {
      const { orderId } = event.detail;
      setNewOrderNotification({ orderId, timestamp: new Date().toISOString() });
      
      // Auto-hide notification after 5 seconds
      setTimeout(() => {
        setNewOrderNotification(null);
      }, 5000);
    };

    // Listen for custom new-order events
    window.addEventListener('new-order', handleNewOrder as EventListener);
    
    // Also poll for notifications in localStorage (fallback)
    const pollNotifications = () => {
      const notifications = JSON.parse(localStorage.getItem('dashboard-notifications') || '[]');
      const latestNotification = notifications[notifications.length - 1];
      
      if (latestNotification && latestNotification.type === 'new-order') {
        const lastSeen = localStorage.getItem('last-seen-notification');
        if (!lastSeen || latestNotification.timestamp > lastSeen) {
          setNewOrderNotification({ 
            orderId: latestNotification.orderId, 
            timestamp: latestNotification.timestamp 
          });
          localStorage.setItem('last-seen-notification', latestNotification.timestamp);
        }
      }
    };

    // Poll every 2 seconds
    const interval = setInterval(pollNotifications, 2000);
    pollNotifications(); // Initial check

    return () => {
      window.removeEventListener('new-order', handleNewOrder as EventListener);
      clearInterval(interval);
    };
  }, []);

  // Load employees for the shifts tab
  useEffect(() => {
    const loadEmployees = () => {
      try {
        const allEmployees = employeeStorage.load();
        setEmployees(allEmployees);
      } catch (error) {
        console.error('Failed to load employees:', error);
      }
    };

    loadEmployees();
  }, []);

  // Load events for the recent events section
  useEffect(() => {
    const loadEvents = () => {
      try {
        const allEvents = eventsStorage.load();
        setEvents(allEvents);
      } catch (error) {
        console.error('Failed to load events:', error);
      }
    };

    loadEvents();
  }, []);

  // Load shifts for staff on duty calculation
  useEffect(() => {
    const loadShifts = () => {
      try {
        const allShifts = shiftStorage.load();
        setShifts(allShifts);
      } catch (error) {
        console.error('Failed to load shifts:', error);
      }
    };

    loadShifts();
  }, []);

  // Load inventory for low stock calculation
  useEffect(() => {
    const loadInventory = () => {
      try {
        const allInventory = inventoryStorage.load();
        setInventory(allInventory);
      } catch (error) {
        console.error('Failed to load inventory:', error);
      }
    };

    loadInventory();
  }, []);

  // Load sales for revenue calculation
  useEffect(() => {
    const loadSales = () => {
      try {
        const allSales = salesStorage.load();
        setSales(allSales);
      } catch (error) {
        console.error('Failed to load sales:', error);
      }
    };

    loadSales();
  }, []);

  // Calculate real metrics from actual data
  const metrics: Metric[] = useMemo(() => {
    // Calculate active events (upcoming events)
    const activeEventsCount = events.filter(event => new Date(event.start) > new Date()).length;
    const totalEventsCount = events.length;
    const eventsChange = totalEventsCount > 0 ? `+${activeEventsCount}` : '0';
    
    // Calculate staff metrics using real shift data
    const totalEmployees = employees.length;
    const staffOnDuty = getStaffOnDutyCount(shifts);
    const availableStaff = getAvailableStaffCount(totalEmployees, shifts);
    const staffChange = availableStaff > 0 ? `${availableStaff} available` : 'All staff busy';
    
    // Calculate revenue from real sales data
    const todayRevenue = salesStorage.getTodaysRevenue() || 0;
    const revenueChangeData = salesStorage.getRevenueChange() || { percentage: 0 };
    const todayRevenueFormatted = `$${todayRevenue.toFixed(0)}`;
    const revenueChange = revenueChangeData.percentage >= 0 
      ? `+${revenueChangeData.percentage.toFixed(0)}%` 
      : `${revenueChangeData.percentage.toFixed(0)}%`;
    
    // Calculate low stock items from real inventory data
    const lowStockItems = getLowStockCount(inventory);
    const inventoryChange = lowStockItems > 0 ? 'Check inventory' : 'All stocked';
    
    // Calculate CRM metrics
    const allCustomers = customerStorage.load() || [];
    const activeCustomers = allCustomers.filter(customer => customer && customer.status === 'active').length;
    const newCustomersThisMonth = allCustomers.filter(customer => {
      if (!customer || !customer.registrationDate) return false;
      const customerDate = new Date(customer.registrationDate);
      const now = new Date();
      return customerDate.getMonth() === now.getMonth() && customerDate.getFullYear() === now.getFullYear();
    }).length;
    
    // Calculate POS metrics
    const todaySales = sales.filter(sale => {
      if (!sale || !sale.timestamp) return false;
      const saleDate = new Date(sale.timestamp);
      const today = new Date();
      return saleDate.toDateString() === today.toDateString();
    });
    const todayTransactions = todaySales.length;
    const avgOrderValue = todayTransactions > 0 ? todayRevenue / todayTransactions : 0;
    
    return [
      { name: "Today's Revenue", value: todayRevenueFormatted, icon: DollarSign, change: revenueChange, changeType: revenueChangeData.percentage >= 0 ? 'increase' : 'decrease' },
      { name: 'Active Events', value: activeEventsCount.toString(), icon: Calendar, change: eventsChange, changeType: 'increase' },
      { name: 'Staff On Duty', value: `${staffOnDuty}/${totalEmployees}`, icon: Users, change: staffChange, changeType: 'neutral' },
      { name: 'Low Stock Items', value: lowStockItems.toString(), icon: Coffee, change: inventoryChange, changeType: 'decrease' },
      { name: 'Active Customers', value: activeCustomers.toString(), icon: Users, change: `+${newCustomersThisMonth} this month`, changeType: 'increase' },
      { name: 'Today\'s Orders', value: todayTransactions.toString(), icon: Receipt, change: `$${avgOrderValue.toFixed(0)} avg`, changeType: 'neutral' },
    ];
  }, [events, employees, shifts, inventory, sales]);

  const recentEvents: EventRow[] = useMemo(() => {
    return events
      .map(event => ({
        id: event.id,
        name: event.title,
        dateISO: event.start,
        status: new Date(event.start) > new Date() ? 'Upcoming' : 'Completed',
        guests: 0, // Events don't have guest count in current schema
      }))
      .sort((a, b) => new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime())
      .slice(0, 5); // Show only the 5 most recent events
  }, [events]);

  // Generate dynamic recent activity from real data
  const recentActivity = useMemo(() => {
    const activities = [];
    
    // Add recent sales
    const recentSales = sales
      .filter(sale => sale && sale.total !== undefined && sale.timestamp)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 3)
      .map(sale => ({
        id: `sale-${sale.id}`,
        type: 'sale',
        content: `New sale: $${(sale.total || 0).toFixed(2)}`,
        time: getTimeAgo(new Date(sale.timestamp)),
        timestamp: new Date(sale.timestamp)
      }));
    
    // Add recent events
    const recentEventActivities = events
      .filter(event => event && event.start && event.title)
      .sort((a, b) => new Date(b.start).getTime() - new Date(a.start).getTime())
      .slice(0, 2)
      .map(event => ({
        id: `event-${event.id}`,
        type: 'event',
        content: `Event: ${event.title}`,
        time: getTimeAgo(new Date(event.start)),
        timestamp: new Date(event.start)
      }));
    
    // Add low stock alerts
    const lowStockItems = inventory
      .filter(item => item && item.quantity !== undefined && item.minQuantity !== undefined && item.name)
      .filter(item => item.quantity <= item.minQuantity);
    const lowStockActivities = lowStockItems.slice(0, 2).map(item => ({
      id: `inventory-${item.id}`,
      type: 'inventory',
      content: `Low stock: ${item.name}`,
      time: 'Just now',
      timestamp: new Date()
    }));
    
    // Combine and sort all activities
    activities.push(...recentSales, ...recentEventActivities, ...lowStockActivities);
    
    return activities
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, 5);
  }, [sales, events, inventory]);



  // Example: friendly fallback for username display
  const username = state?.user?.username ?? state?.user?.email ?? 'Owner';

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
              <p className="mt-1 text-muted-foreground">
                Welcome back, <span className="font-medium text-card-foreground">{username}</span>. Here's what's happening with your business today.
              </p>
            </div>
            <NotificationSystem />
          </div>
        </div>

        {/* New Order Notification */}
        {newOrderNotification && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg shadow-sm animate-in slide-in-from-top-2 duration-300">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <ShoppingCart className="h-5 w-5 text-green-400" />
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-green-800">
                  New Order Received!
                </p>
                <p className="text-sm text-green-700">
                  Order #{newOrderNotification.orderId} has been placed and is ready for processing.
                </p>
              </div>
              <div className="ml-auto pl-3">
                <button
                  onClick={() => setNewOrderNotification(null)}
                  className="text-green-400 hover:text-green-600"
                >
                  <span className="sr-only">Dismiss</span>
                  <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Navigation Tabs */}
        <div className="mb-8">
          <div className="border-b border-border bg-card/50 backdrop-blur-sm">
            <nav className="-mb-px flex flex-wrap gap-2 sm:gap-4 px-2 sm:px-0" role="tablist">
              <button
                onClick={() => { setActiveTab('overview'); setActiveSubTab(''); }}
                className={`group relative py-3 px-3 sm:px-4 border-b-2 font-medium text-sm sm:text-base transition-all duration-200 rounded-t-lg ${
                  activeTab === 'overview'
                    ? 'border-primary text-primary bg-primary/5'
                    : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border hover:bg-muted/50'
                }`}
                role="tab"
                aria-selected={activeTab === 'overview'}
                aria-controls="overview-panel"
              >
                <div className="flex items-center gap-2 sm:gap-3">
                  <BarChart3 className="h-4 w-4 sm:h-5 sm:w-5 transition-transform group-hover:scale-110" />
                  <span className="hidden sm:inline font-semibold">Overview</span>
                  <span className="sm:hidden font-semibold">Overview</span>
                </div>
                {activeTab === 'overview' && (
                  <div className="absolute inset-x-0 bottom-0 h-0.5 bg-primary rounded-full" />
                )}
              </button>
              
              <button
                onClick={() => { setActiveTab('operations'); setActiveSubTab('events'); }}
                className={`group relative py-3 px-3 sm:px-4 border-b-2 font-medium text-sm sm:text-base transition-all duration-200 rounded-t-lg ${
                  activeTab === 'operations'
                    ? 'border-primary text-primary bg-primary/5'
                    : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border hover:bg-muted/50'
                }`}
                role="tab"
                aria-selected={activeTab === 'operations'}
                aria-controls="operations-panel"
              >
                <div className="flex items-center gap-2 sm:gap-3">
                  <Coffee className="h-4 w-4 sm:h-5 sm:w-5 transition-transform group-hover:scale-110" />
                  <span className="hidden sm:inline font-semibold">Operations</span>
                  <span className="sm:hidden font-semibold">Ops</span>
                </div>
                {activeTab === 'operations' && (
                  <div className="absolute inset-x-0 bottom-0 h-0.5 bg-primary rounded-full" />
                )}
              </button>
              
              <button
                onClick={() => { setActiveTab('customers'); setActiveSubTab('users'); }}
                className={`group relative py-3 px-3 sm:px-4 border-b-2 font-medium text-sm sm:text-base transition-all duration-200 rounded-t-lg ${
                  activeTab === 'customers'
                    ? 'border-primary text-primary bg-primary/5'
                    : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border hover:bg-muted/50'
                }`}
                role="tab"
                aria-selected={activeTab === 'customers'}
                aria-controls="customers-panel"
              >
                <div className="flex items-center gap-2 sm:gap-3">
                  <Users className="h-4 w-4 sm:h-5 sm:w-5 transition-transform group-hover:scale-110" />
                  <span className="hidden sm:inline font-semibold">Customers</span>
                  <span className="sm:hidden font-semibold">Customers</span>
                </div>
                {activeTab === 'customers' && (
                  <div className="absolute inset-x-0 bottom-0 h-0.5 bg-primary rounded-full" />
                )}
              </button>
              
              <button
                onClick={() => { setActiveTab('analytics'); setActiveSubTab('overview'); }}
                className={`group relative py-3 px-3 sm:px-4 border-b-2 font-medium text-sm sm:text-base transition-all duration-200 rounded-t-lg ${
                  activeTab === 'analytics'
                    ? 'border-primary text-primary bg-primary/5'
                    : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border hover:bg-muted/50'
                }`}
                role="tab"
                aria-selected={activeTab === 'analytics'}
                aria-controls="analytics-panel"
              >
                <div className="flex items-center gap-2 sm:gap-3">
                  <TrendingUp className="h-4 w-4 sm:h-5 sm:w-5 transition-transform group-hover:scale-110" />
                  <span className="hidden sm:inline font-semibold">Analytics</span>
                  <span className="sm:hidden font-semibold">Analytics</span>
                </div>
                {activeTab === 'analytics' && (
                  <div className="absolute inset-x-0 bottom-0 h-0.5 bg-primary rounded-full" />
                )}
              </button>
              
              <button
                onClick={() => { setActiveTab('pos'); setActiveSubTab('pos-system'); }}
                className={`group relative py-3 px-3 sm:px-4 border-b-2 font-medium text-sm sm:text-base transition-all duration-200 rounded-t-lg ${
                  activeTab === 'pos'
                    ? 'border-primary text-primary bg-primary/5'
                    : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border hover:bg-muted/50'
                }`}
                role="tab"
                aria-selected={activeTab === 'pos'}
                aria-controls="pos-panel"
              >
                <div className="flex items-center gap-2 sm:gap-3">
                  <ShoppingCart className="h-4 w-4 sm:h-5 sm:w-5 transition-transform group-hover:scale-110" />
                  <span className="hidden sm:inline font-semibold">POS</span>
                  <span className="sm:hidden font-semibold">POS</span>
                </div>
                {activeTab === 'pos' && (
                  <div className="absolute inset-x-0 bottom-0 h-0.5 bg-primary rounded-full" />
                )}
              </button>
              
              <button
                onClick={() => { setActiveTab('data'); setActiveSubTab(''); }}
                className={`group relative py-3 px-3 sm:px-4 border-b-2 font-medium text-sm sm:text-base transition-all duration-200 rounded-t-lg ${
                  activeTab === 'data'
                    ? 'border-primary text-primary bg-primary/5'
                    : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border hover:bg-muted/50'
                }`}
                role="tab"
                aria-selected={activeTab === 'data'}
                aria-controls="data-panel"
              >
                <div className="flex items-center gap-2 sm:gap-3">
                  <Database className="h-4 w-4 sm:h-5 sm:w-5 transition-transform group-hover:scale-110" />
                  <span className="hidden sm:inline font-semibold">Data</span>
                  <span className="sm:hidden font-semibold">Data</span>
                </div>
                {activeTab === 'data' && (
                  <div className="absolute inset-x-0 bottom-0 h-0.5 bg-primary rounded-full" />
                )}
              </button>
            </nav>
          </div>

          {/* Sub-tabs for grouped functionality */}
          {activeTab === 'operations' && (
            <div className="bg-muted/30 border-b border-border/50">
              <nav className="flex flex-wrap gap-1 px-4 py-2" role="tablist">
                {[
                  { key: 'events', label: 'Events', icon: Calendar, description: 'Manage coffee events and bookings' },
                  { key: 'employees', label: 'Staff', icon: Users, description: 'Employee management and roles' },
                  { key: 'shifts', label: 'Shifts', icon: Coffee, description: 'Schedule and shift management' },
                  { key: 'inventory', label: 'Inventory', icon: Database, description: 'Stock and product management' },
                  { key: 'orders', label: 'Orders', icon: Receipt, description: 'Manage customer orders and fulfillment' }
                ].map(({ key, label, icon: Icon, description }) => (
                  <button
                    key={key}
                    onClick={() => setActiveSubTab(key)}
                    className={`group relative py-2 px-3 border-b-2 font-medium text-sm transition-all duration-200 rounded-lg ${
                      activeSubTab === key
                        ? 'border-primary text-primary bg-primary/10 shadow-sm'
                        : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border hover:bg-muted/50'
                    }`}
                    role="tab"
                    aria-selected={activeSubTab === key}
                    aria-controls={`${key}-panel`}
                    title={description}
                  >
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4 transition-transform group-hover:scale-110" />
                      <span className="font-medium">{label}</span>
                    </div>
                    {activeSubTab === key && (
                      <div className="absolute inset-x-0 bottom-0 h-0.5 bg-primary rounded-full" />
                    )}
                  </button>
                ))}
              </nav>
            </div>
          )}

          {activeTab === 'customers' && (
            <div className="bg-muted/30 border-b border-border/50">
              <nav className="flex flex-wrap gap-1 px-4 py-2" role="tablist">
                {[
                  { key: 'users', label: 'All Users', icon: Users, description: 'Manage customer accounts and profiles' },
                  { key: 'crm', label: 'CRM Dashboard', icon: BarChart3, description: 'Customer relationship management' },
                  { key: 'communication', label: 'Communication', icon: MessageSquare, description: 'Customer messaging and outreach' }
                ].map(({ key, label, icon: Icon, description }) => (
                  <button
                    key={key}
                    onClick={() => setActiveSubTab(key)}
                    className={`group relative py-2 px-3 border-b-2 font-medium text-sm transition-all duration-200 rounded-lg ${
                      activeSubTab === key
                        ? 'border-primary text-primary bg-primary/10 shadow-sm'
                        : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border hover:bg-muted/50'
                    }`}
                    role="tab"
                    aria-selected={activeSubTab === key}
                    aria-controls={`${key}-panel`}
                    title={description}
                  >
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4 transition-transform group-hover:scale-110" />
                      <span className="font-medium">{label}</span>
                    </div>
                    {activeSubTab === key && (
                      <div className="absolute inset-x-0 bottom-0 h-0.5 bg-primary rounded-full" />
                    )}
                  </button>
                ))}
              </nav>
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="bg-muted/30 border-b border-border/50">
              <nav className="flex flex-wrap gap-1 px-4 py-2" role="tablist">
                {[
                  { key: 'overview', label: 'Analytics Overview', icon: BarChart3, description: 'Comprehensive business analytics dashboard' },
                  { key: 'customer-analytics', label: 'Customer Analytics', icon: TrendingUp, description: 'Customer behavior and insights' },
                  { key: 'sales-analytics', label: 'Sales Analytics', icon: DollarSign, description: 'Sales performance and revenue analysis' }
                ].map(({ key, label, icon: Icon, description }) => (
                  <button
                    key={key}
                    onClick={() => setActiveSubTab(key)}
                    className={`group relative py-2 px-3 border-b-2 font-medium text-sm transition-all duration-200 rounded-lg ${
                      activeSubTab === key
                        ? 'border-primary text-primary bg-primary/10 shadow-sm'
                        : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border hover:bg-muted/50'
                    }`}
                    role="tab"
                    aria-selected={activeSubTab === key}
                    aria-controls={`${key}-panel`}
                    title={description}
                  >
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4 transition-transform group-hover:scale-110" />
                      <span className="font-medium">{label}</span>
                    </div>
                    {activeSubTab === key && (
                      <div className="absolute inset-x-0 bottom-0 h-0.5 bg-primary rounded-full" />
                    )}
                  </button>
                ))}
              </nav>
            </div>
          )}

          {activeTab === 'pos' && (
            <div className="bg-muted/30 border-b border-border/50">
              <nav className="flex flex-wrap gap-1 px-4 py-2" role="tablist">
                {[
                  { key: 'pos-system', label: 'POS System', icon: ShoppingCart, description: 'Point of sale transaction processing' },
                  { key: 'pos-dashboard', label: 'POS Analytics', icon: CreditCard, description: 'Sales analytics and reporting' }
                ].map(({ key, label, icon: Icon, description }) => (
                  <button
                    key={key}
                    onClick={() => setActiveSubTab(key)}
                    className={`group relative py-2 px-3 border-b-2 font-medium text-sm transition-all duration-200 rounded-lg ${
                      activeSubTab === key
                        ? 'border-primary text-primary bg-primary/10 shadow-sm'
                        : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border hover:bg-muted/50'
                    }`}
                    role="tab"
                    aria-selected={activeSubTab === key}
                    aria-controls={`${key}-panel`}
                    title={description}
                  >
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4 transition-transform group-hover:scale-110" />
                      <span className="font-medium">{label}</span>
                    </div>
                    {activeSubTab === key && (
                      <div className="absolute inset-x-0 bottom-0 h-0.5 bg-primary rounded-full" />
                    )}
                  </button>
                ))}
              </nav>
            </div>
          )}
        </div>

        {/* Overview Tab Content */}
        {activeTab === 'overview' && (
          <>
            {/* Metrics Grid */}
            <div className="grid grid-cols-1 gap-4 mt-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6" aria-hidden={!!state?.isLoading}>
              {metrics.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.name} className="bg-card overflow-hidden shadow-md rounded-lg" role="region" aria-label={item.name}>
                    <div className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <dt className="text-xs font-medium text-muted-foreground truncate mb-1">
                            {item.name}
                          </dt>
                          <dd className="text-xl font-bold text-card-foreground truncate">
                            {item.value}
                          </dd>
                          {item.change && (
                            <div
                              className={`text-xs font-medium mt-1 ${
                                item.changeType === 'increase'
                                  ? 'text-green-500'
                                  : item.changeType === 'decrease'
                                  ? 'text-red-500'
                                  : 'text-muted-foreground'
                              }`}
                            >
                              {item.change}
                            </div>
                          )}
                        </div>
                        <div className="flex-shrink-0 ml-2">
                          <Icon className="h-5 w-5 text-muted-foreground" aria-hidden={true} />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Quick Actions */}
            <div className="mt-8">
              <div className="bg-card shadow-md rounded-lg p-6">
                <h3 className="text-lg font-semibold text-card-foreground mb-6">Quick Actions</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                  <button
                    onClick={() => { setActiveTab('operations'); setActiveSubTab('events'); }}
                    className="flex flex-col items-center p-4 border border-muted-foreground/20 rounded-lg hover:bg-muted/50 hover:border-blue-500/30 transition-all duration-200 group min-h-[80px]"
                  >
                    <Calendar className="h-6 w-6 text-blue-600 mb-2 group-hover:scale-110 transition-transform" />
                    <span className="text-sm font-medium text-center text-card-foreground group-hover:text-blue-600 transition-colors">Add Event</span>
                  </button>
                  <button
                    onClick={() => { setActiveTab('pos'); setActiveSubTab('pos-system'); }}
                    className="flex flex-col items-center p-4 border border-muted-foreground/20 rounded-lg hover:bg-muted/50 hover:border-green-500/30 transition-all duration-200 group min-h-[80px]"
                  >
                    <ShoppingCart className="h-6 w-6 text-green-600 mb-2 group-hover:scale-110 transition-transform" />
                    <span className="text-sm font-medium text-center text-card-foreground group-hover:text-green-600 transition-colors">New Sale</span>
                  </button>
                  <button
                    onClick={() => { setActiveTab('customers'); setActiveSubTab('users'); }}
                    className="flex flex-col items-center p-4 border border-muted-foreground/20 rounded-lg hover:bg-muted/50 hover:border-purple-500/30 transition-all duration-200 group min-h-[80px]"
                  >
                    <Users className="h-6 w-6 text-purple-600 mb-2 group-hover:scale-110 transition-transform" />
                    <span className="text-sm font-medium text-center text-card-foreground group-hover:text-purple-600 transition-colors">Add Customer</span>
                  </button>
                  <button
                    onClick={() => { setActiveTab('operations'); setActiveSubTab('inventory'); }}
                    className="flex flex-col items-center p-4 border border-muted-foreground/20 rounded-lg hover:bg-muted/50 hover:border-orange-500/30 transition-all duration-200 group min-h-[80px]"
                  >
                    <Coffee className="h-6 w-6 text-orange-600 mb-2 group-hover:scale-110 transition-transform" />
                    <span className="text-sm font-medium text-center text-card-foreground group-hover:text-orange-600 transition-colors">Check Inventory</span>
                  </button>
                  <button
                    onClick={() => { setActiveTab('analytics'); setActiveSubTab('overview'); }}
                    className="flex flex-col items-center p-4 border border-muted-foreground/20 rounded-lg hover:bg-muted/50 hover:border-indigo-500/30 transition-all duration-200 group min-h-[80px]"
                  >
                    <BarChart3 className="h-6 w-6 text-indigo-600 mb-2 group-hover:scale-110 transition-transform" />
                    <span className="text-sm font-medium text-center text-card-foreground group-hover:text-indigo-600 transition-colors">View Reports</span>
                  </button>
                  <button
                    onClick={() => { setActiveTab('customers'); setActiveSubTab('crm'); }}
                    className="flex flex-col items-center p-4 border border-muted-foreground/20 rounded-lg hover:bg-muted/50 hover:border-pink-500/30 transition-all duration-200 group min-h-[80px]"
                  >
                    <MessageSquare className="h-6 w-6 text-pink-600 mb-2 group-hover:scale-110 transition-transform" />
                    <span className="text-sm font-medium text-center text-card-foreground group-hover:text-pink-600 transition-colors">Send Campaign</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
              {/* Recent Events */}
              <div className="lg:col-span-2" aria-live="polite">
                <div className="bg-card shadow-md overflow-hidden sm:rounded-lg">
                  <div className="px-4 py-5 sm:px-6 border-b border-border">
                    <h3 className="text-lg leading-6 font-medium text-card-foreground">
                      Recent Events
                    </h3>
                    <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                      Upcoming and past events at your coffee shop.
                    </p>
                  </div>

                  {/* Table */}
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y border-border" role="table" aria-label="Recent events table">
                      <thead className="bg-muted">
                        <tr>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Event</th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Date &amp; Time</th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Guests</th>
                        </tr>
                      </thead>
                      <tbody className="bg-card divide-y border-border">
                        {recentEvents.map((event) => {
                          const isUpcoming = event.status === 'Upcoming';
                          const formattedDate = formatDate(event.dateISO);
                          const formattedTime = formatTime(event.dateISO) || event.time;
                          return (
                            <tr key={event.id} className="hover:bg-muted">
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm font-medium text-card-foreground">{event.name}</div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm text-card-foreground">{formattedDate}</div>
                                {formattedTime && <div className="text-sm text-muted-foreground">{formattedTime}</div>}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span
                                  className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                    isUpcoming ? 'bg-blue-500/10 text-blue-500' : 'bg-green-500/10 text-green-500'
                                  }`}
                                  aria-label={`Status: ${event.status}`}
                                >
                                  {event.status}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-card-foreground">{event.guests} {event.guests === 1 ? 'guest' : 'guests'}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div className="bg-muted px-4 py-3 sm:px-6 text-right">
                    <Link
                      to="/events"
                      className="group inline-flex items-center justify-center px-5 py-2.5 rounded-lg text-sm font-semibold text-primary-foreground bg-primary hover:bg-primary/90 active:bg-primary/95 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-all duration-200 shadow-md"
                    >
                      <Calendar className="h-5 w-5 mr-2 text-primary-foreground transition-transform duration-300 ease-in-out group-hover:scale-110 group-hover:translate-y-[-1px] group-hover:text-amber-300" />
                      <span>View All Events</span>
                    </Link>
                  </div>
                </div>
              </div>

              {/* Recent Activity */}
              <div className="lg:col-span-1">
                <div className="bg-card shadow-md overflow-hidden sm:rounded-lg" role="region" aria-label="Recent activity">
                  <div className="px-4 py-5 sm:px-6 border-b border-border">
                    <h3 className="text-lg leading-6 font-medium text-card-foreground">Recent Activity</h3>
                  </div>
                  <div className="px-4 py-5 sm:p-6">
                    <div className="flow-root">
                      <ul className="-mb-8" role="list">
                        {recentActivity.length > 0 ? recentActivity.map((activity, idx) => (
                          <li key={activity.id}>
                            <div className="relative pb-8">
                              {idx !== 2 ? <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-border" aria-hidden="true" /> : null}
                              <div className="relative flex space-x-3">
                                <div>
                                  <span
                                    className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-card ${
                                      activity.type === 'sale' ? 'bg-green-500' : activity.type === 'event' ? 'bg-blue-500' : 'bg-yellow-500'
                                    }`}
                                    aria-hidden="true"
                                  >
                                    {activity.type === 'sale' ? (
                                      <DollarSign className="h-5 w-5 text-white" />
                                    ) : activity.type === 'event' ? (
                                      <Calendar className="h-5 w-5 text-white" />
                                    ) : (
                                      <Coffee className="h-5 w-5 text-white" />
                                    )}
                                  </span>
                                </div>
                                <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                                  <div>
                                    <p className="text-sm text-card-foreground">{activity.content}</p>
                                  </div>
                                  <div className="text-right text-sm whitespace-nowrap text-muted-foreground">
                                    <time dateTime={activity.timestamp.toISOString()}>{activity.time}</time>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </li>
                        )) : (
                          <li>
                            <div className="text-center py-8 text-muted-foreground">
                              <p>No recent activity</p>
                            </div>
                          </li>
                        )}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Inline suggestions: show placeholder loading if state.isLoading */}
            {state?.isLoading && (
              <div role="status" className="mt-6 flex items-center space-x-2 text-sm text-muted-foreground">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" strokeOpacity="0.2" />
                  <path d="M22 12a10 10 0 00-10-10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                </svg>
                <span>Refreshing dashboard…</span>
              </div>
            )}
          </>
        )}

        {/* Operations Tab Content */}
        {activeTab === 'operations' && (
          <div className="space-y-6">
            {activeSubTab === 'events' && <EventManagement />}
            {activeSubTab === 'employees' && <ManageEmployees />}
            {activeSubTab === 'shifts' && (
              <div className="bg-card p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-semibold text-card-foreground mb-4">Employee Shifts</h2>
                <p className="text-muted-foreground mb-6">Manage employee schedules and shifts</p>
                <EmployeeSchedule employees={employees} />
              </div>
            )}
            {activeSubTab === 'inventory' && <InventoryManagement />}
            {activeSubTab === 'orders' && <OrderManagement />}
          </div>
        )}

        {/* Customers Tab Content */}
        {activeTab === 'customers' && (
          <div className="space-y-6">
            {activeSubTab === 'users' && <UnifiedUserManagement />}
            {activeSubTab === 'crm' && <CRMDashboard />}
            {activeSubTab === 'communication' && <CustomerCommunication />}
          </div>
        )}

        {/* Analytics Tab Content */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            {activeSubTab === 'overview' && <AnalyticsOverview />}
            {activeSubTab === 'customer-analytics' && <CustomerAnalytics />}
            {activeSubTab === 'sales-analytics' && <POSDashboard />}
          </div>
        )}

        {/* POS Tab Content */}
        {activeTab === 'pos' && (
          <div className="space-y-6">
            {activeSubTab === 'pos-system' && <POSSystem />}
            {activeSubTab === 'pos-dashboard' && <POSDashboard />}
          </div>
        )}

        {/* Data Management Tab */}
        {activeTab === 'data' && (
          <div className="space-y-6">
            <DataManagement />
          </div>
        )}
      </div>
    </div>
  );
};

export default CompanyDashboard;

