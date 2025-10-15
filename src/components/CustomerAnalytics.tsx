// src/components/CustomerAnalytics.tsx
import React, { useState, useEffect, useMemo } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  DollarSign, 
  Calendar, 
  Filter,
  Download,
  RefreshCw,
  Eye,
  Mail,
  Phone,
  MapPin,
  Star,
  Clock,
  Target
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { customerStorage } from '../utils/customerStorage';
import { salesStorage } from '../utils/salesStorage';
import type { Customer } from '../types/customer';
import { format, subDays, startOfMonth, endOfMonth, startOfDay, endOfDay, addDays } from 'date-fns';

interface CustomerAnalytics {
  customerLifetimeValue: number;
  averageOrderFrequency: number;
  customerRetentionRate: number;
  newCustomerAcquisition: number;
  customerSegments: {
    vip: Customer[];
    regular: Customer[];
    new: Customer[];
    atRisk: Customer[];
  };
  revenueBySegment: {
    vip: number;
    regular: number;
    new: number;
    atRisk: number;
  };
  monthlyTrends: {
    date: string;
    newCustomers: number;
    revenue: number;
    orders: number;
  }[];
}

const CustomerAnalytics: React.FC = () => {
  const [analytics, setAnalytics] = useState<CustomerAnalytics | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [selectedSegment, setSelectedSegment] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadAnalytics();
  }, [selectedPeriod]);

  const loadAnalytics = async () => {
    setIsLoading(true);
    try {
      const customers = customerStorage.load();
      const sales = salesStorage.load();

      console.log('Loading analytics - customers:', customers.length, 'sales:', sales.length);

      // Calculate customer lifetime value
      const totalRevenue = sales.reduce((sum, sale) => sum + sale.amount, 0);
      const customerLifetimeValue = customers.length > 0 ? totalRevenue / customers.length : 0;

      // Calculate average order frequency
      const totalOrders = customers.reduce((sum, customer) => sum + customer.totalOrders, 0);
      const averageOrderFrequency = customers.length > 0 ? totalOrders / customers.length : 0;

      // Calculate retention rate (customers active in last 30 days)
      const thirtyDaysAgo = subDays(new Date(), 30);
      const activeCustomers = customers.filter(customer => {
        const lastLogin = customer.lastLoginDate ? new Date(customer.lastLoginDate) : new Date(customer.registrationDate);
        return lastLogin >= thirtyDaysAgo;
      }).length;
      const customerRetentionRate = customers.length > 0 ? (activeCustomers / customers.length) * 100 : 0;

      // New customer acquisition
      const periodStart = getPeriodStart(selectedPeriod);
      const newCustomerAcquisition = customers.filter(customer => 
        new Date(customer.registrationDate) >= periodStart
      ).length;

      // Customer segments
      const customerSegments = {
        vip: customers.filter(c => c.totalSpent > 500),
        regular: customers.filter(c => c.totalOrders > 10 && c.totalSpent <= 500),
        new: customers.filter(c => {
          const registrationDate = new Date(c.registrationDate);
          return registrationDate >= subDays(new Date(), 30);
        }),
        atRisk: customers.filter(c => {
          const lastLogin = c.lastLoginDate ? new Date(c.lastLoginDate) : new Date(c.registrationDate);
          return lastLogin < subDays(new Date(), 30) && c.totalOrders > 0;
        })
      };

      // Revenue by segment
      const revenueBySegment = {
        vip: customerSegments.vip.reduce((sum, c) => sum + c.totalSpent, 0),
        regular: customerSegments.regular.reduce((sum, c) => sum + c.totalSpent, 0),
        new: customerSegments.new.reduce((sum, c) => sum + c.totalSpent, 0),
        atRisk: customerSegments.atRisk.reduce((sum, c) => sum + c.totalSpent, 0)
      };

      // Monthly trends
      const monthlyTrends = generateMonthlyTrends(selectedPeriod, customers, sales);

      const analyticsData = {
        customerLifetimeValue,
        averageOrderFrequency,
        customerRetentionRate,
        newCustomerAcquisition,
        customerSegments,
        revenueBySegment,
        monthlyTrends
      };

      console.log('Analytics data calculated:', analyticsData);
      setAnalytics(analyticsData);
    } catch (error) {
      console.error('Failed to load analytics:', error);
      // Set empty analytics data instead of leaving it null
      setAnalytics({
        customerLifetimeValue: 0,
        averageOrderFrequency: 0,
        customerRetentionRate: 0,
        newCustomerAcquisition: 0,
        customerSegments: { vip: [], regular: [], new: [], atRisk: [] },
        revenueBySegment: { vip: 0, regular: 0, new: 0, atRisk: 0 },
        monthlyTrends: []
      });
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

  const generateMonthlyTrends = (period: string, customers: Customer[], sales: any[]) => {
    const periodStart = getPeriodStart(period);
    const endDate = new Date();
    const days = [];
    let currentDate = new Date(periodStart);
    while (currentDate <= endDate) {
      days.push(new Date(currentDate));
      currentDate = addDays(currentDate, 1);
    }
    
    return days.map(day => {
      const dayStart = startOfDay(day);
      const dayEnd = endOfDay(day);
      
      const newCustomers = customers.filter(c => {
        const regDate = new Date(c.registrationDate);
        return regDate >= dayStart && regDate <= dayEnd;
      }).length;
      
      const daySales = sales.filter(s => {
        const saleDate = new Date(s.timestamp);
        return saleDate >= dayStart && saleDate <= dayEnd;
      });
      
      const revenue = daySales.reduce((sum, sale) => sum + sale.amount, 0);
      const orders = daySales.length;
      
      return {
        date: format(day, 'MMM dd'),
        newCustomers,
        revenue,
        orders
      };
    });
  };

  const getSegmentColor = (segment: string) => {
    const colors = {
      vip: 'bg-yellow-100 text-yellow-800',
      regular: 'bg-blue-100 text-blue-800',
      new: 'bg-green-100 text-green-800',
      atRisk: 'bg-red-100 text-red-800'
    };
    return colors[segment as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getSegmentIcon = (segment: string) => {
    const icons = {
      vip: Star,
      regular: Users,
      new: Target,
      atRisk: Clock
    };
    return icons[segment as keyof typeof icons] || Users;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="text-center py-8">
        <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground">Loading analytics data...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-card p-6 rounded-lg shadow-md">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-card-foreground flex items-center gap-2">
              <BarChart3 className="h-6 w-6" />
              Customer Analytics
            </h2>
            <p className="text-muted-foreground mt-1">
              Deep insights into customer behavior and business performance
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
            <button className="px-3 py-2 border border-muted-foreground/50 rounded-lg bg-background text-foreground hover:bg-muted">
              <Download className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-card p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Customer Lifetime Value</p>
              <p className="text-2xl font-bold text-green-600">${analytics.customerLifetimeValue.toFixed(2)}</p>
            </div>
            <DollarSign className="h-8 w-8 text-muted-foreground" />
          </div>
        </div>
        
        <div className="bg-card p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Avg Order Frequency</p>
              <p className="text-2xl font-bold text-blue-600">{analytics.averageOrderFrequency.toFixed(1)}</p>
            </div>
            <TrendingUp className="h-8 w-8 text-muted-foreground" />
          </div>
        </div>
        
        <div className="bg-card p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Retention Rate</p>
              <p className="text-2xl font-bold text-purple-600">{analytics.customerRetentionRate.toFixed(1)}%</p>
            </div>
            <Users className="h-8 w-8 text-muted-foreground" />
          </div>
        </div>
        
        <div className="bg-card p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">New Customers</p>
              <p className="text-2xl font-bold text-green-600">{analytics.newCustomerAcquisition}</p>
            </div>
            <Target className="h-8 w-8 text-muted-foreground" />
          </div>
        </div>
      </div>

      {/* Customer Segments */}
      <div className="bg-card p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold text-card-foreground mb-4">Customer Segments</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Object.entries(analytics.customerSegments).map(([segment, customers]) => {
            const Icon = getSegmentIcon(segment);
            const color = getSegmentColor(segment);
            const revenue = analytics.revenueBySegment[segment as keyof typeof analytics.revenueBySegment];
            
            return (
              <div
                key={segment}
                className={`p-4 rounded-lg border-2 cursor-pointer transition-colors ${
                  selectedSegment === segment
                    ? 'border-primary bg-primary/5'
                    : 'border-muted-foreground/20 hover:border-muted-foreground/40'
                }`}
                onClick={() => setSelectedSegment(segment)}
              >
                <div className="flex items-center gap-3 mb-2">
                  <Icon className="h-5 w-5 text-muted-foreground" />
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${color}`}>
                    {segment.toUpperCase()}
                  </span>
                </div>
                <div className="text-2xl font-bold mb-1">{customers.length}</div>
                <div className="text-sm text-muted-foreground">${revenue.toFixed(2)} revenue</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Segment Details */}
      {selectedSegment !== 'all' && (
        <div className="bg-card p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-card-foreground mb-4">
            {selectedSegment.toUpperCase()} Customers ({analytics.customerSegments[selectedSegment as keyof typeof analytics.customerSegments]?.length || 0})
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-muted-foreground/20">
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Customer</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Email</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Total Spent</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Orders</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Last Activity</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {analytics.customerSegments[selectedSegment as keyof typeof analytics.customerSegments]?.map((customer) => (
                  <tr key={customer.id} className="border-b border-muted-foreground/10 hover:bg-muted/50">
                    <td className="py-3 px-4">
                      <div className="font-medium">{customer.firstName} {customer.lastName}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-sm text-muted-foreground">{customer.email}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium">${customer.totalSpent.toFixed(2)}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-sm">{customer.totalOrders}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-sm text-muted-foreground">
                        {customer.lastLoginDate 
                          ? format(new Date(customer.lastLoginDate), 'MMM dd, yyyy')
                          : 'Never'
                        }
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <button className="p-1 text-blue-600 hover:text-blue-700" title="View Details">
                          <Eye className="h-4 w-4" />
                        </button>
                        <button className="p-1 text-green-600 hover:text-green-700" title="Send Email">
                          <Mail className="h-4 w-4" />
                        </button>
                        <button className="p-1 text-purple-600 hover:text-purple-700" title="Call">
                          <Phone className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Trends Chart */}
      <div className="bg-card p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold text-card-foreground mb-4">Trends Over Time</h3>
        <div className="h-64">
          {analytics && analytics.monthlyTrends.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={analytics.monthlyTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--muted-foreground))" />
                <XAxis 
                  dataKey="date" 
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  tickFormatter={(value) => format(new Date(value), 'MMM dd')}
                />
                <YAxis 
                  yAxisId="left"
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                />
                <YAxis 
                  yAxisId="right"
                  orientation="right"
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  tickFormatter={(value) => `$${value}`}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '6px',
                    color: 'hsl(var(--foreground))'
                  }}
                  formatter={(value: number, name: string) => [
                    name === 'revenue' ? `$${value.toFixed(2)}` : value,
                    name === 'revenue' ? 'Revenue' : name === 'newCustomers' ? 'New Customers' : 'Orders'
                  ]}
                  labelFormatter={(label) => format(new Date(label), 'MMM dd, yyyy')}
                />
                <Legend />
                <Line 
                  yAxisId="left"
                  type="linear" 
                  dataKey="newCustomers" 
                  stroke="#3b82f6" 
                  strokeWidth={2}
                  name="New Customers"
                  dot={{ fill: '#3b82f6', stroke: '#3b82f6', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, stroke: '#3b82f6', strokeWidth: 2, fill: '#3b82f6' }}
                  connectNulls={false}
                />
                <Line 
                  yAxisId="right"
                  type="linear" 
                  dataKey="revenue" 
                  stroke="#10b981" 
                  strokeWidth={2}
                  name="Revenue"
                  dot={{ fill: '#10b981', stroke: '#10b981', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, stroke: '#10b981', strokeWidth: 2, fill: '#10b981' }}
                  connectNulls={false}
                />
                <Line 
                  yAxisId="left"
                  type="linear" 
                  dataKey="orders" 
                  stroke="#f59e0b" 
                  strokeWidth={2}
                  name="Orders"
                  dot={{ fill: '#f59e0b', stroke: '#f59e0b', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, stroke: '#f59e0b', strokeWidth: 2, fill: '#f59e0b' }}
                  connectNulls={false}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center bg-muted/20 rounded-lg">
              <div className="text-center">
                <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                <p className="text-muted-foreground">No trend data available</p>
                <p className="text-sm text-muted-foreground">Customer and sales data will appear here</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerAnalytics;
