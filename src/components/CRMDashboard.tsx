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
  name: string;
  criteria: string;
  count: number;
  color: string;
  description: string;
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

  useEffect(() => {
    loadCRMData();
  }, [selectedPeriod]);

  const loadCRMData = () => {
    try {
      const customers = customerStorage.load();
      const sales = salesStorage.load();
      const events = eventsStorage.load();

      // Calculate stats
      const totalCustomers = customers.length;
      const activeCustomers = customers.filter(c => c.status === 'active').length;
      
      const thisMonth = new Date();
      thisMonth.setDate(1);
      const newCustomersThisMonth = customers.filter(c => 
        new Date(c.registrationDate) >= thisMonth
      ).length;

      const totalRevenue = sales.reduce((sum, sale) => sum + sale.amount, 0);
      
      const periodStart = getPeriodStart(selectedPeriod);
      const monthlyRevenue = sales
        .filter(sale => new Date(sale.timestamp) >= periodStart)
        .reduce((sum, sale) => sum + sale.amount, 0);

      const averageOrderValue = sales.length > 0 ? totalRevenue / sales.length : 0;

      // Calculate retention rate (simplified)
      const activeLastMonth = customers.filter(c => {
        const lastLogin = c.lastLoginDate ? new Date(c.lastLoginDate) : new Date(c.registrationDate);
        return lastLogin >= subDays(new Date(), 30);
      }).length;
      const customerRetentionRate = totalCustomers > 0 ? (activeLastMonth / totalCustomers) * 100 : 0;

      const topCustomers = customerStorage.getTopCustomers(5);
      
      // Recent activity (simplified)
      const recentActivity = [
        ...sales.slice(0, 3).map(sale => ({
          type: 'sale',
          description: `Sale of $${sale.amount.toFixed(2)}`,
          timestamp: sale.timestamp,
          icon: DollarSign
        })),
        ...customers.slice(0, 2).map(customer => ({
          type: 'customer',
          description: `New customer: ${customer.firstName} ${customer.lastName}`,
          timestamp: customer.registrationDate,
          icon: Users
        }))
      ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

      const upcomingEvents = events
        .filter(event => new Date(event.start) >= new Date())
        .slice(0, 3);

      setStats({
        totalCustomers,
        activeCustomers,
        newCustomersThisMonth,
        totalRevenue,
        monthlyRevenue,
        averageOrderValue,
        customerRetentionRate,
        topCustomers,
        recentActivity,
        upcomingEvents,
        lowStockItems: [] // TODO: Implement inventory integration
      });
    } catch (error) {
      console.error('Failed to load CRM data:', error);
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

  const customerSegments: CustomerSegment[] = useMemo(() => [
    {
      name: 'VIP Customers',
      criteria: 'totalSpent > 500',
      count: stats.topCustomers.filter(c => c.totalSpent > 500).length,
      color: 'bg-yellow-100 text-yellow-800',
      description: 'High-value customers'
    },
    {
      name: 'Regular Customers',
      criteria: 'totalOrders > 10',
      count: stats.topCustomers.filter(c => c.totalOrders > 10).length,
      color: 'bg-blue-100 text-blue-800',
      description: 'Frequent visitors'
    },
    {
      name: 'New Customers',
      criteria: 'registered this month',
      count: stats.newCustomersThisMonth,
      color: 'bg-green-100 text-green-800',
      description: 'Recently joined'
    },
    {
      name: 'At Risk',
      criteria: 'no activity > 30 days',
      count: stats.topCustomers.filter(c => {
        const lastLogin = c.lastLoginDate ? new Date(c.lastLoginDate) : new Date(c.registrationDate);
        return lastLogin < subDays(new Date(), 30);
      }).length,
      color: 'bg-red-100 text-red-800',
      description: 'Need re-engagement'
    }
  ], [stats]);

  const StatCard = ({ title, value, icon: Icon, change, color = 'text-foreground' }: any) => (
    <div className="bg-card p-6 rounded-lg shadow-md">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className={`text-2xl font-bold ${color}`}>{value}</p>
          {change && (
            <p className={`text-sm ${change > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {change > 0 ? '+' : ''}{change}% vs last period
            </p>
          )}
        </div>
        <Icon className="h-8 w-8 text-muted-foreground" />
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
          <div className="flex gap-2">
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value as any)}
              className="px-3 py-2 border border-muted-foreground/50 rounded-lg bg-background text-foreground"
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
          change={12}
        />
        <StatCard
          title="Active Customers"
          value={stats.activeCustomers.toLocaleString()}
          icon={CheckCircle}
          change={8}
          color="text-green-600"
        />
        <StatCard
          title="Monthly Revenue"
          value={`$${stats.monthlyRevenue.toLocaleString()}`}
          icon={DollarSign}
          change={15}
          color="text-green-600"
        />
        <StatCard
          title="Avg Order Value"
          value={`$${stats.averageOrderValue.toFixed(2)}`}
          icon={TrendingUp}
          change={5}
        />
      </div>

      {/* Customer Segments */}
      <div className="bg-card p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold text-card-foreground mb-4">Customer Segments</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {customerSegments.map((segment) => (
            <div
              key={segment.name}
              className={`p-4 rounded-lg border-2 cursor-pointer transition-colors ${
                selectedSegment === segment.name.toLowerCase().replace(' ', '-')
                  ? 'border-primary bg-primary/5'
                  : 'border-muted-foreground/20 hover:border-muted-foreground/40'
              }`}
              onClick={() => setSelectedSegment(segment.name.toLowerCase().replace(' ', '-'))}
            >
              <div className="flex items-center justify-between mb-2">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${segment.color}`}>
                  {segment.name}
                </span>
                <span className="text-2xl font-bold">{segment.count}</span>
              </div>
              <p className="text-sm text-muted-foreground">{segment.description}</p>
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
            {stats.topCustomers.map((customer, index) => (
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
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-card p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-card-foreground mb-4 flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Recent Activity
          </h3>
          <div className="space-y-3">
            {stats.recentActivity.map((activity, index) => (
              <div key={index} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <activity.icon className="h-4 w-4 text-muted-foreground" />
                <div className="flex-1">
                  <p className="text-sm">{activity.description}</p>
                  <p className="text-xs text-muted-foreground">
                    {format(new Date(activity.timestamp), 'MMM dd, yyyy HH:mm')}
                  </p>
                </div>
              </div>
            ))}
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
          <button className="p-4 border border-muted-foreground/20 rounded-lg hover:bg-muted/50 transition-colors text-left">
            <Mail className="h-5 w-5 text-blue-600 mb-2" />
            <p className="font-medium">Send Email Campaign</p>
            <p className="text-sm text-muted-foreground">Reach out to customers</p>
          </button>
          <button className="p-4 border border-muted-foreground/20 rounded-lg hover:bg-muted/50 transition-colors text-left">
            <Gift className="h-5 w-5 text-green-600 mb-2" />
            <p className="font-medium">Create Promotion</p>
            <p className="text-sm text-muted-foreground">Boost sales with offers</p>
          </button>
          <button className="p-4 border border-muted-foreground/20 rounded-lg hover:bg-muted/50 transition-colors text-left">
            <Target className="h-5 w-5 text-purple-600 mb-2" />
            <p className="font-medium">Customer Analysis</p>
            <p className="text-sm text-muted-foreground">Deep dive into data</p>
          </button>
          <button className="p-4 border border-muted-foreground/20 rounded-lg hover:bg-muted/50 transition-colors text-left">
            <Coffee className="h-5 w-5 text-amber-600 mb-2" />
            <p className="font-medium">Menu Optimization</p>
            <p className="text-sm text-muted-foreground">Improve offerings</p>
          </button>
        </div>
      </div>
    </div>
  );
};

export default CRMDashboard;
