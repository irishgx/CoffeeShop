// src/components/CRMDashboard.tsx
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Users, 
  DollarSign, 
  TrendingUp, 
  Calendar, 
  Star, 
  Target, 
  BarChart3, 
  Mail, 
  Phone, 
  MapPin,
  Clock,
  Coffee,
  Gift,
  AlertCircle,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { customerStorage } from '../utils/customerStorage';
import { salesStorage } from '../utils/salesStorage';
import { userStorage } from '../utils/userStorage';
import { eventsStorage } from '../utils/eventsStorage';
import type { Customer } from '../types/customer';
import type { Sale } from '../utils/salesStorage';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';

interface CRMStats {
  totalCustomers: number;
  activeCustomers: number;
  newCustomersThisMonth: number;
  totalRevenue: number;
  monthlyRevenue: number;
  averageOrderValue: number;
  customerRetentionRate: number;
  topCustomers: Customer[];
  recentActivity: any[];
  upcomingEvents: any[];
  lowStockItems: any[];
}

interface CustomerSegment {
  id: string;
  name: string;
  criteria: string;
  count: number;
  color: string;
  description: string;
  isCustom: boolean;
  createdAt: string;
  customers?: Customer[];
}

interface SegmentCriteria {
  field: 'totalSpent' | 'totalOrders' | 'lastLoginDate' | 'registrationDate' | 'status';
  operator: '>' | '<' | '>=' | '<=' | '=' | 'contains';
  value: string | number;
  logic?: 'AND' | 'OR';
}

const CRMDashboard: React.FC = () => {
  const [stats, setStats] = useState<CRMStats>({
    totalCustomers: 0,
    activeCustomers: 0,
    newCustomersThisMonth: 0,
    totalRevenue: 0,
    monthlyRevenue: 0,
    averageOrderValue: 0,
    customerRetentionRate: 0,
    topCustomers: [],
    recentActivity: [],
    upcomingEvents: [],
    lowStockItems: []
  });

  const [selectedPeriod, setSelectedPeriod] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [selectedSegment, setSelectedSegment] = useState<string>('all');
  const [customSegments, setCustomSegments] = useState<CustomerSegment[]>([]);
  const [showSegmentModal, setShowSegmentModal] = useState(false);
  const [editingSegment, setEditingSegment] = useState<CustomerSegment | null>(null);
  const [segmentCustomers, setSegmentCustomers] = useState<Customer[]>([]);
  const [showSegmentCustomers, setShowSegmentCustomers] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [previousStats, setPreviousStats] = useState<CRMStats | null>(null);

  useEffect(() => {
    loadCRMData();
  }, [selectedPeriod]);

  const loadCRMData = async () => {
    setIsLoading(true);
    try {
      const customers = customerStorage.load();
      const sales = salesStorage.load();
      const events = eventsStorage.load();

      // Calculate current period stats
      const totalCustomers = customers.length;
      const activeCustomers = customers.filter(c => c.status === 'active').length;
      
      const thisMonth = new Date();
      thisMonth.setDate(1);
      const newCustomersThisMonth = customers.filter(c => 
        new Date(c.registrationDate) >= thisMonth
      ).length;

      const totalRevenue = sales.reduce((sum, sale) => sum + sale.amount, 0);
      
      const periodStart = getPeriodStart(selectedPeriod);
      const currentPeriodRevenue = sales
        .filter(sale => new Date(sale.timestamp) >= periodStart)
        .reduce((sum, sale) => sum + sale.amount, 0);

      const averageOrderValue = sales.length > 0 ? totalRevenue / sales.length : 0;

      // Calculate retention rate (improved)
      const thirtyDaysAgo = subDays(new Date(), 30);
      const activeLastMonth = customers.filter(c => {
        const lastLogin = c.lastLoginDate ? new Date(c.lastLoginDate) : new Date(c.registrationDate);
        return lastLogin >= thirtyDaysAgo;
      }).length;
      const customerRetentionRate = totalCustomers > 0 ? (activeLastMonth / totalCustomers) * 100 : 0;

      const topCustomers = customerStorage.getTopCustomers(5);
      
      // Recent activity (improved)
      const recentActivity = [
        ...sales.slice(0, 5).map(sale => ({
          type: 'sale',
          description: `Sale of $${sale.amount.toFixed(2)}${sale.customerName ? ` to ${sale.customerName}` : ''}`,
          timestamp: sale.timestamp,
          icon: DollarSign
        })),
        ...customers.slice(0, 3).map(customer => ({
          type: 'customer',
          description: `New customer: ${customer.firstName} ${customer.lastName}`,
          timestamp: customer.registrationDate,
          icon: Users
        }))
      ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

      const upcomingEvents = events
        .filter(event => new Date(event.start) >= new Date())
        .slice(0, 3);

      // Calculate previous period for comparison
      const previousPeriodStart = getPeriodStart(selectedPeriod === '7d' ? '7d' : selectedPeriod === '30d' ? '7d' : selectedPeriod === '90d' ? '30d' : '90d');
      const previousPeriodRevenue = sales
        .filter(sale => {
          const saleDate = new Date(sale.timestamp);
          return saleDate >= previousPeriodStart && saleDate < periodStart;
        })
        .reduce((sum, sale) => sum + sale.amount, 0);

      const newStats = {
        totalCustomers,
        activeCustomers,
        newCustomersThisMonth,
        totalRevenue,
        monthlyRevenue: currentPeriodRevenue,
        averageOrderValue,
        customerRetentionRate,
        topCustomers,
        recentActivity,
        upcomingEvents,
        lowStockItems: [] // TODO: Implement inventory integration
      };

      setPreviousStats(stats);
      setStats(newStats);
    } catch (error) {
      console.error('Failed to load CRM data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getPeriodStart = (period: string): Date => {
    const now = new Date();
    switch (period) {
      case '7d': return subDays(now, 7);
      case '30d': return subDays(now, 30);
      case '90d': return subDays(now, 90);
      case '1y': return subDays(now, 365);
      default: return subDays(now, 30);
    }
  };

  const calculatePercentageChange = (current: number, previous: number): number => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return Math.round(((current - previous) / previous) * 100);
  };

  // Load custom segments from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('coffee_shop_custom_segments');
    if (stored) {
      setCustomSegments(JSON.parse(stored));
    }
  }, []);

  // Save custom segments to localStorage
  const saveCustomSegments = (segments: CustomerSegment[]) => {
    setCustomSegments(segments);
    localStorage.setItem('coffee_shop_custom_segments', JSON.stringify(segments));
  };

  // Filter customers based on segment criteria
  const filterCustomersBySegment = (segment: CustomerSegment): Customer[] => {
    const customers = customerStorage.load();
    
    switch (segment.name) {
      case 'VIP Customers':
        return customers.filter(c => c.totalSpent > 500);
      case 'Regular Customers':
        return customers.filter(c => c.totalOrders > 10);
      case 'New Customers':
        const thisMonth = new Date();
        thisMonth.setDate(1);
        return customers.filter(c => new Date(c.registrationDate) >= thisMonth);
      case 'At Risk':
        return customers.filter(c => {
          const lastLogin = c.lastLoginDate ? new Date(c.lastLoginDate) : new Date(c.registrationDate);
          return lastLogin < subDays(new Date(), 30);
        });
      default:
        // For custom segments, implement more complex filtering logic
        return customers.filter(c => {
          // This is a simplified version - in a real app, you'd parse the criteria string
          if (segment.criteria.includes('totalSpent >')) {
            const value = parseInt(segment.criteria.split('>')[1].trim());
            return c.totalSpent > value;
          }
          if (segment.criteria.includes('totalOrders >')) {
            const value = parseInt(segment.criteria.split('>')[1].trim());
            return c.totalOrders > value;
          }
          return false;
        });
    }
  };

  const customerSegments: CustomerSegment[] = useMemo(() => {
    const predefinedSegments: CustomerSegment[] = [
      {
        id: 'vip',
        name: 'VIP Customers',
        criteria: 'totalSpent > 500',
        count: 0,
        color: 'bg-yellow-100 text-yellow-800',
        description: 'High-value customers',
        isCustom: false,
        createdAt: new Date().toISOString()
      },
      {
        id: 'regular',
        name: 'Regular Customers',
        criteria: 'totalOrders > 10',
        count: 0,
        color: 'bg-blue-100 text-blue-800',
        description: 'Frequent visitors',
        isCustom: false,
        createdAt: new Date().toISOString()
      },
      {
        id: 'new',
        name: 'New Customers',
        criteria: 'registered this month',
        count: stats.newCustomersThisMonth,
        color: 'bg-green-100 text-green-800',
        description: 'Recently joined',
        isCustom: false,
        createdAt: new Date().toISOString()
      },
      {
        id: 'at-risk',
        name: 'At Risk',
        criteria: 'no activity > 30 days',
        count: 0,
        color: 'bg-red-100 text-red-800',
        description: 'Need re-engagement',
        isCustom: false,
        createdAt: new Date().toISOString()
      }
    ];

    // Calculate counts for predefined segments
    const customers = customerStorage.load();
    predefinedSegments.forEach(segment => {
      const filteredCustomers = filterCustomersBySegment(segment);
      segment.count = filteredCustomers.length;
      segment.customers = filteredCustomers;
    });

    return [...predefinedSegments, ...customSegments];
  }, [stats, customSegments]);

  // Handle segment click
  const handleSegmentClick = (segment: CustomerSegment) => {
    const customers = filterCustomersBySegment(segment);
    setSegmentCustomers(customers);
    setShowSegmentCustomers(true);
    setSelectedSegment(segment.id);
  };

  // Create new custom segment
  const createCustomSegment = (segment: Omit<CustomerSegment, 'id' | 'count' | 'customers' | 'createdAt'>) => {
    const newSegment: CustomerSegment = {
      ...segment,
      id: `segment_${Date.now()}`,
      count: 0,
      customers: [],
      createdAt: new Date().toISOString()
    };
    
    const customers = filterCustomersBySegment(newSegment);
    newSegment.count = customers.length;
    newSegment.customers = customers;
    
    const updatedSegments = [...customSegments, newSegment];
    saveCustomSegments(updatedSegments);
    setShowSegmentModal(false);
  };

  // Delete custom segment
  const deleteCustomSegment = (segmentId: string) => {
    const updatedSegments = customSegments.filter(s => s.id !== segmentId);
    saveCustomSegments(updatedSegments);
  };

  const StatCard = ({ title, value, icon: Icon, change, color = 'text-foreground' }: any) => (
    <div className="bg-card p-6 rounded-lg shadow-md">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className={`text-2xl font-bold ${color}`}>{value}</p>
          {change !== undefined && change !== 0 && (
            <div className="flex items-center mt-2">
              <TrendingUp className={`h-4 w-4 ${change >= 0 ? 'text-green-600' : 'text-red-600'}`} />
              <span className={`text-sm ml-1 ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {change > 0 ? '+' : ''}{change}%
              </span>
              <span className="text-xs text-muted-foreground ml-1">vs previous period</span>
            </div>
          )}
          {change === 0 && (
            <div className="flex items-center mt-2">
              <span className="text-sm text-muted-foreground">No change</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-full ${color.replace('text-', 'bg-').replace('-600', '-100')}`}>
          <Icon className={`h-6 w-6 ${color}`} />
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-card p-6 rounded-lg shadow-md">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-card-foreground flex items-center gap-2">
              <BarChart3 className="h-6 w-6" />
              CRM Dashboard
            </h2>
            <p className="text-muted-foreground mt-1">
              Customer relationship management and business analytics
            </p>
          </div>
          <div className="flex items-center gap-4">
            {isLoading && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                <span className="text-sm">Loading...</span>
              </div>
            )}
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value as any)}
              className="px-3 py-2 border border-muted-foreground/50 rounded-lg bg-background text-foreground"
              disabled={isLoading}
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="1y">Last year</option>
            </select>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Customers"
          value={stats.totalCustomers.toLocaleString()}
          icon={Users}
          change={previousStats ? calculatePercentageChange(stats.totalCustomers, previousStats.totalCustomers) : 0}
        />
        <StatCard
          title="Active Customers"
          value={stats.activeCustomers.toLocaleString()}
          icon={CheckCircle}
          change={previousStats ? calculatePercentageChange(stats.activeCustomers, previousStats.activeCustomers) : 0}
          color="text-green-600"
        />
        <StatCard
          title="Monthly Revenue"
          value={`$${stats.monthlyRevenue.toLocaleString()}`}
          icon={DollarSign}
          change={previousStats ? calculatePercentageChange(stats.monthlyRevenue, previousStats.monthlyRevenue) : 0}
          color="text-green-600"
        />
        <StatCard
          title="Avg Order Value"
          value={`$${stats.averageOrderValue.toFixed(2)}`}
          icon={TrendingUp}
          change={previousStats ? calculatePercentageChange(stats.averageOrderValue, previousStats.averageOrderValue) : 0}
        />
      </div>

      {/* Customer Segments */}
      <div className="bg-card p-6 rounded-lg shadow-md">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-card-foreground">Customer Segments</h3>
          <button
            onClick={() => setShowSegmentModal(true)}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-2 group"
          >
            <Target className="h-4 w-4 group-hover:scale-110 group-hover:rotate-12 transition-transform duration-300 group-hover:text-amber-300" />
            Create Segment
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {customerSegments.map((segment) => (
            <div
              key={segment.id}
              className={`p-4 rounded-lg border-2 cursor-pointer transition-colors group ${
                selectedSegment === segment.id
                  ? 'border-primary bg-primary/5'
                  : 'border-muted-foreground/20 hover:border-muted-foreground/40'
              }`}
              onClick={() => handleSegmentClick(segment)}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${segment.color}`}>
                    {segment.name}
                  </span>
                  {segment.isCustom && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteCustomSegment(segment.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700 transition-opacity"
                    >
                      <XCircle className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <span className="text-2xl font-bold">{segment.count}</span>
              </div>
              <p className="text-sm text-muted-foreground mb-2">{segment.description}</p>
              <p className="text-xs text-muted-foreground">Click to view customers</p>
            </div>
          ))}
        </div>
      </div>

      {/* Top Customers & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Customers */}
        <div className="bg-card p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-card-foreground mb-4 flex items-center gap-2">
            <Star className="h-5 w-5" />
            Top Customers
          </h3>
        <div className="space-y-3">
          {stats.topCustomers.length > 0 ? (
            stats.topCustomers.map((customer, index) => (
              <div key={customer.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-sm font-medium">{index + 1}</span>
                  </div>
                  <div>
                    <p className="font-medium">{customer.firstName} {customer.lastName}</p>
                    <p className="text-sm text-muted-foreground">{customer.email}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium">${customer.totalSpent.toFixed(2)}</p>
                  <p className="text-sm text-muted-foreground">{customer.totalOrders} orders</p>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Star className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No customer data available</p>
            </div>
          )}
        </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-card p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-card-foreground mb-4 flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Recent Activity
          </h3>
          <div className="space-y-3">
            {stats.recentActivity.length > 0 ? (
              stats.recentActivity.map((activity, index) => (
                <div key={index} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                  <activity.icon className="h-4 w-4 text-muted-foreground" />
                  <div className="flex-1">
                    <p className="text-sm">{activity.description}</p>
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(activity.timestamp), 'MMM dd, yyyy HH:mm')}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No recent activity</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Upcoming Events */}
      <div className="bg-card p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold text-card-foreground mb-4 flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          Upcoming Events
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {stats.upcomingEvents.map((event) => (
            <div key={event.id} className="p-4 border border-muted-foreground/20 rounded-lg">
              <h4 className="font-medium text-card-foreground">{event.title}</h4>
              <p className="text-sm text-muted-foreground mt-1">
                {format(new Date(event.start), 'MMM dd, yyyy')}
              </p>
              <p className="text-sm text-muted-foreground">
                {event.description?.substring(0, 100)}...
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-card p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold text-card-foreground mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <button 
            onClick={() => {
              // Navigate to Communication tab
              const event = new CustomEvent('navigateToTab', { detail: { tab: 'communication' } });
              window.dispatchEvent(event);
            }}
            className="p-4 border border-muted-foreground/20 rounded-lg hover:bg-muted/50 transition-colors text-left group"
          >
            <Mail className="h-5 w-5 text-blue-600 mb-2 group-hover:scale-110 transition-transform" />
            <p className="font-medium">Send Email Campaign</p>
            <p className="text-sm text-muted-foreground">Reach out to customers</p>
          </button>
          <button 
            onClick={() => {
              // Navigate to POS System for promotions
              const event = new CustomEvent('navigateToTab', { detail: { tab: 'pos' } });
              window.dispatchEvent(event);
            }}
            className="p-4 border border-muted-foreground/20 rounded-lg hover:bg-muted/50 transition-colors text-left group"
          >
            <Gift className="h-5 w-5 text-green-600 mb-2 group-hover:scale-110 transition-transform" />
            <p className="font-medium">Create Promotion</p>
            <p className="text-sm text-muted-foreground">Boost sales with offers</p>
          </button>
          <button 
            onClick={() => {
              // Navigate to Analytics tab
              const event = new CustomEvent('navigateToTab', { detail: { tab: 'analytics' } });
              window.dispatchEvent(event);
            }}
            className="p-4 border border-muted-foreground/20 rounded-lg hover:bg-muted/50 transition-colors text-left group"
          >
            <Target className="h-5 w-5 text-purple-600 mb-2 group-hover:scale-110 transition-transform" />
            <p className="font-medium">Customer Analysis</p>
            <p className="text-sm text-muted-foreground">Deep dive into data</p>
          </button>
          <button 
            onClick={() => {
              // Navigate to Operations > Inventory
              const event = new CustomEvent('navigateToTab', { detail: { tab: 'operations', subTab: 'inventory' } });
              window.dispatchEvent(event);
            }}
            className="p-4 border border-muted-foreground/20 rounded-lg hover:bg-muted/50 transition-colors text-left group"
          >
            <Coffee className="h-5 w-5 text-amber-600 mb-2 group-hover:scale-110 transition-transform" />
            <p className="font-medium">Menu Optimization</p>
            <p className="text-sm text-muted-foreground">Improve offerings</p>
          </button>
        </div>
      </div>

      {/* Create Segment Modal */}
      {showSegmentModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg shadow-lg w-full max-w-md">
            <div className="p-6 border-b border-muted-foreground/20">
              <h3 className="text-lg font-semibold text-card-foreground">Create Custom Segment</h3>
            </div>
            <div className="p-6">
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.target as HTMLFormElement);
                createCustomSegment({
                  name: formData.get('name') as string,
                  criteria: formData.get('criteria') as string,
                  color: formData.get('color') as string,
                  description: formData.get('description') as string,
                  isCustom: true
                });
              }} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-1">Segment Name</label>
                  <input
                    name="name"
                    type="text"
                    required
                    className="w-full px-3 py-2 border border-muted-foreground/30 rounded-lg bg-background text-foreground"
                    placeholder="e.g., High Spenders"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-1">Criteria</label>
                  <select
                    name="criteria"
                    required
                    className="w-full px-3 py-2 border border-muted-foreground/30 rounded-lg bg-background text-foreground"
                  >
                    <option value="totalSpent > 1000">Total Spent &gt; $1000</option>
                    <option value="totalSpent > 750">Total Spent &gt; $750</option>
                    <option value="totalOrders > 20">Total Orders &gt; 20</option>
                    <option value="totalOrders > 15">Total Orders &gt; 15</option>
                    <option value="status = active">Active Status</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-1">Color</label>
                  <select
                    name="color"
                    required
                    className="w-full px-3 py-2 border border-muted-foreground/30 rounded-lg bg-background text-foreground"
                  >
                    <option value="bg-purple-100 text-purple-800">Purple</option>
                    <option value="bg-pink-100 text-pink-800">Pink</option>
                    <option value="bg-indigo-100 text-indigo-800">Indigo</option>
                    <option value="bg-teal-100 text-teal-800">Teal</option>
                    <option value="bg-orange-100 text-orange-800">Orange</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-1">Description</label>
                  <input
                    name="description"
                    type="text"
                    required
                    className="w-full px-3 py-2 border border-muted-foreground/30 rounded-lg bg-background text-foreground"
                    placeholder="Brief description of this segment"
                  />
                </div>
                <div className="flex gap-2 pt-4">
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                  >
                    Create Segment
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSegmentModal(false)}
                    className="flex-1 px-4 py-2 border border-muted-foreground/30 rounded-lg hover:bg-muted transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Segment Customers Modal */}
      {showSegmentCustomers && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg shadow-lg w-full max-w-4xl h-[80vh] flex flex-col">
            <div className="p-6 border-b border-muted-foreground/20">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-card-foreground">
                  Segment Customers ({segmentCustomers.length})
                </h3>
                <button
                  onClick={() => setShowSegmentCustomers(false)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <XCircle className="h-6 w-6" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {segmentCustomers.map((customer) => (
                  <div key={customer.id} className="p-4 border border-muted-foreground/20 rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-sm font-medium">
                          {customer.firstName[0]}{customer.lastName[0]}
                        </span>
                      </div>
                      <div>
                        <h4 className="font-medium">{customer.firstName} {customer.lastName}</h4>
                        <p className="text-sm text-muted-foreground">{customer.email}</p>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Total Spent:</span>
                        <span className="font-medium">${customer.totalSpent.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Orders:</span>
                        <span className="font-medium">{customer.totalOrders}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Status:</span>
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          customer.status === 'active' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {customer.status}
                        </span>
                      </div>
                    </div>
                    {customer.notes && (
                      <div className="mt-3 pt-3 border-t border-muted-foreground/20">
                        <p className="text-xs text-muted-foreground">{customer.notes}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              {segmentCustomers.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No customers found in this segment</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CRMDashboard;
