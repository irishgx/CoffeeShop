// src/pages/CompanyDashboard.tsx
import React, { useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Calendar, DollarSign, Users, Coffee, BarChart3, Database, Receipt, TrendingUp, MessageSquare, ShoppingCart, CreditCard } from 'lucide-react';
import EventManagement from '../components/EventManagement';
import ManageEmployees from '../components/ManageEmployees';
import { EmployeeSchedule } from '../components/schedule/EmployeeSchedule';
import { DataManagement } from '../components/DataManagement';
import InventoryManagement from '../components/InventoryManagement';
import SalesManagement from '../components/SalesManagement';
import UnifiedUserManagement from '../components/UnifiedUserManagement';
import CRMDashboard from '../components/CRMDashboard';
import CustomerAnalytics from '../components/CustomerAnalytics';
import CustomerCommunication from '../components/CustomerCommunication';
import POSSystem from '../components/POSSystem';
import POSDashboard from '../components/POSDashboard';
import NotificationSystem from '../components/NotificationSystem';
import { employeeStorage } from '../utils/jsonStorage';
import { eventsStorage } from '../utils/eventsStorage';
import { shiftStorage, getStaffOnDutyCount, getAvailableStaffCount, type Shift } from '../utils/shiftStorage';
import { inventoryStorage, getLowStockCount, type InventoryItem } from '../utils/inventoryStorage';
import { salesStorage, type Sale } from '../utils/salesStorage';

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
    const todayRevenue = salesStorage.getTodaysRevenue();
    const revenueChangeData = salesStorage.getRevenueChange();
    const todayRevenueFormatted = `$${todayRevenue.toFixed(0)}`;
    const revenueChange = revenueChangeData.percentage >= 0 
      ? `+${revenueChangeData.percentage.toFixed(0)}%` 
      : `${revenueChangeData.percentage.toFixed(0)}%`;
    
    // Calculate low stock items from real inventory data
    const lowStockItems = getLowStockCount(inventory);
    const inventoryChange = lowStockItems > 0 ? 'Check inventory' : 'All stocked';
    
    return [
      { name: "Today's Revenue", value: todayRevenueFormatted, icon: DollarSign, change: revenueChange, changeType: revenueChangeData.percentage >= 0 ? 'increase' : 'decrease' },
      { name: 'Active Events', value: activeEventsCount.toString(), icon: Calendar, change: eventsChange, changeType: 'increase' },
      { name: 'Staff On Duty', value: `${staffOnDuty}/${totalEmployees}`, icon: Users, change: staffChange, changeType: 'neutral' },
      { name: 'Low Stock Items', value: lowStockItems.toString(), icon: Coffee, change: inventoryChange, changeType: 'decrease' },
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

        {/* Main Navigation Tabs */}
        <div className="mb-8">
          <div className="border-b border-border">
            <nav className="-mb-px flex flex-wrap gap-1 sm:gap-2">
              <button
                onClick={() => { setActiveTab('overview'); setActiveSubTab(''); }}
                className={`py-2 px-2 sm:px-3 border-b-2 font-medium text-xs sm:text-sm transition-colors duration-200 ${
                  activeTab === 'overview'
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
                }`}
              >
                <div className="flex items-center gap-1 sm:gap-2">
                  <BarChart3 className="h-3 w-3 sm:h-4 sm:w-4" />
                  <span className="hidden sm:inline">Overview</span>
                  <span className="sm:hidden">Overview</span>
                </div>
              </button>
              <button
                onClick={() => { setActiveTab('operations'); setActiveSubTab('events'); }}
                className={`py-2 px-2 sm:px-3 border-b-2 font-medium text-xs sm:text-sm transition-colors duration-200 ${
                  activeTab === 'operations'
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
                }`}
              >
                <div className="flex items-center gap-1 sm:gap-2">
                  <Coffee className="h-3 w-3 sm:h-4 sm:w-4" />
                  <span className="hidden sm:inline">Operations</span>
                  <span className="sm:hidden">Ops</span>
                </div>
              </button>
              <button
                onClick={() => { setActiveTab('customers'); setActiveSubTab('users'); }}
                className={`py-2 px-2 sm:px-3 border-b-2 font-medium text-xs sm:text-sm transition-colors duration-200 ${
                  activeTab === 'customers'
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
                }`}
              >
                <div className="flex items-center gap-1 sm:gap-2">
                  <Users className="h-3 w-3 sm:h-4 sm:w-4" />
                  <span className="hidden sm:inline">Customers</span>
                  <span className="sm:hidden">Customers</span>
                </div>
              </button>
              <button
                onClick={() => { setActiveTab('analytics'); setActiveSubTab('overview'); }}
                className={`py-2 px-2 sm:px-3 border-b-2 font-medium text-xs sm:text-sm transition-colors duration-200 ${
                  activeTab === 'analytics'
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
                }`}
              >
                <div className="flex items-center gap-1 sm:gap-2">
                  <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4" />
                  <span className="hidden sm:inline">Analytics</span>
                  <span className="sm:hidden">Analytics</span>
                </div>
              </button>
              <button
                onClick={() => { setActiveTab('pos'); setActiveSubTab('pos-system'); }}
                className={`py-2 px-2 sm:px-3 border-b-2 font-medium text-xs sm:text-sm transition-colors duration-200 ${
                  activeTab === 'pos'
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
                }`}
              >
                <div className="flex items-center gap-1 sm:gap-2">
                  <ShoppingCart className="h-3 w-3 sm:h-4 sm:w-4" />
                  <span className="hidden sm:inline">POS</span>
                  <span className="sm:hidden">POS</span>
                </div>
              </button>
              <button
                onClick={() => { setActiveTab('data'); setActiveSubTab(''); }}
                className={`py-2 px-2 sm:px-3 border-b-2 font-medium text-xs sm:text-sm transition-colors duration-200 ${
                  activeTab === 'data'
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
                }`}
              >
                <div className="flex items-center gap-1 sm:gap-2">
                  <Database className="h-3 w-3 sm:h-4 sm:w-4" />
                  <span className="hidden sm:inline">Data</span>
                  <span className="sm:hidden">Data</span>
                </div>
              </button>
            </nav>
          </div>

          {/* Sub-tabs for grouped functionality */}
          {activeTab === 'operations' && (
            <div className="border-b border-muted-foreground/20">
              <nav className="flex space-x-1 px-4">
                {[
                  { key: 'events', label: 'Events', icon: Calendar },
                  { key: 'employees', label: 'Staff', icon: Users },
                  { key: 'shifts', label: 'Shifts', icon: Coffee },
                  { key: 'inventory', label: 'Inventory', icon: Database }
                ].map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    onClick={() => setActiveSubTab(key)}
                    className={`py-2 px-3 border-b-2 font-medium text-xs transition-colors duration-200 ${
                      activeSubTab === key
                        ? 'border-primary text-primary'
                        : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
                    }`}
                  >
                    <div className="flex items-center gap-1">
                      <Icon className="h-3 w-3" />
                      <span>{label}</span>
                    </div>
                  </button>
                ))}
              </nav>
            </div>
          )}

          {activeTab === 'customers' && (
            <div className="border-b border-muted-foreground/20">
              <nav className="flex space-x-1 px-4">
                {[
                  { key: 'users', label: 'All Users', icon: Users },
                  { key: 'crm', label: 'CRM Dashboard', icon: BarChart3 },
                  { key: 'communication', label: 'Communication', icon: MessageSquare }
                ].map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    onClick={() => setActiveSubTab(key)}
                    className={`py-2 px-3 border-b-2 font-medium text-xs transition-colors duration-200 ${
                      activeSubTab === key
                        ? 'border-primary text-primary'
                        : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
                    }`}
                  >
                    <div className="flex items-center gap-1">
                      <Icon className="h-3 w-3" />
                      <span>{label}</span>
                    </div>
                  </button>
                ))}
              </nav>
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="border-b border-muted-foreground/20">
              <nav className="flex space-x-1 px-4">
                {[
                  { key: 'overview', label: 'Analytics Overview', icon: BarChart3 },
                  { key: 'customer-analytics', label: 'Customer Analytics', icon: TrendingUp },
                  { key: 'sales-analytics', label: 'Sales Analytics', icon: DollarSign }
                ].map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    onClick={() => setActiveSubTab(key)}
                    className={`py-2 px-3 border-b-2 font-medium text-xs transition-colors duration-200 ${
                      activeSubTab === key
                        ? 'border-primary text-primary'
                        : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
                    }`}
                  >
                    <div className="flex items-center gap-1">
                      <Icon className="h-3 w-3" />
                      <span>{label}</span>
                    </div>
                  </button>
                ))}
              </nav>
            </div>
          )}

          {activeTab === 'pos' && (
            <div className="border-b border-muted-foreground/20">
              <nav className="flex space-x-1 px-4">
                {[
                  { key: 'pos-system', label: 'POS System', icon: ShoppingCart },
                  { key: 'pos-dashboard', label: 'POS Analytics', icon: CreditCard }
                ].map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    onClick={() => setActiveSubTab(key)}
                    className={`py-2 px-3 border-b-2 font-medium text-xs transition-colors duration-200 ${
                      activeSubTab === key
                        ? 'border-primary text-primary'
                        : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
                    }`}
                  >
                    <div className="flex items-center gap-1">
                      <Icon className="h-3 w-3" />
                      <span>{label}</span>
                    </div>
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
            <div className="grid grid-cols-1 gap-5 mt-6 sm:grid-cols-2 lg:grid-cols-4" aria-hidden={!!state?.isLoading}>
              {metrics.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.name} className="bg-card overflow-hidden shadow-md rounded-lg" role="region" aria-label={item.name}>
                    <div className="p-5">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <Icon className="h-6 w-6 text-muted-foreground" aria-hidden={true} />
                        </div>
                        <div className="ml-5 w-0 flex-1">
                          <dl>
                            <dt className="text-sm font-medium text-muted-foreground truncate">
                              {item.name}
                            </dt>
                            <dd className="flex items-baseline">
                              <div className="text-2xl font-semibold text-card-foreground">
                                {item.value}
                              </div>
                              <div
                                className={`ml-2 flex items-baseline text-sm font-semibold ${
                                  item.changeType === 'increase'
                                    ? 'text-green-500'
                                    : item.changeType === 'decrease'
                                    ? 'text-red-500'
                                    : 'text-muted-foreground'
                                }`}
                                aria-hidden={item.changeType === 'neutral'}
                              >
                                {item.change}
                              </div>
                            </dd>
                          </dl>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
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
                        {[
                          { id: 1, type: 'sale', content: 'New sale: $24.95', time: '2h ago' },
                          { id: 2, type: 'event', content: 'New event booked: Team Workshop', time: '1d ago' },
                          { id: 3, type: 'inventory', content: 'Low stock alert: Oat Milk', time: '2d ago' },
                        ].map((activity, idx) => (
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
                                    <time dateTime={new Date().toISOString()}>{activity.time}</time>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </li>
                        ))}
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
            {activeSubTab === 'overview' && <CustomerAnalytics />}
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
