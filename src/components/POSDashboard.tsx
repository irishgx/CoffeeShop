// src/components/POSDashboard.tsx
import React, { useState, useEffect, useMemo } from 'react';
import { 
  BarChart3, 
  DollarSign, 
  ShoppingCart, 
  TrendingUp, 
  Clock, 
  Users, 
  Coffee, 
  Calendar,
  RefreshCw,
  Download,
  Filter,
  Target,
  Star,
  AlertCircle
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { salesStorage } from '../utils/salesStorage';
import { customerStorage } from '../utils/customerStorage';
import type { Sale } from '../utils/salesStorage';
import { format, subDays, startOfDay, endOfDay, eachDayOfInterval } from 'date-fns';

interface POSStats {
  todayRevenue: number;
  todayTransactions: number;
  averageOrderValue: number;
  topSellingItems: { name: string; quantity: number; revenue: number }[];
  hourlySales: { hour: number; revenue: number; transactions: number }[];
  paymentMethodBreakdown: { method: string; count: number; revenue: number }[];
  customerStats: {
    totalCustomers: number;
    newCustomers: number;
    returningCustomers: number;
    averageSpending: number;
  };
}

const POSDashboard: React.FC = () => {
  const [stats, setStats] = useState<POSStats>({
    todayRevenue: 0,
    todayTransactions: 0,
    averageOrderValue: 0,
    topSellingItems: [],
    hourlySales: [],
    paymentMethodBreakdown: [],
    customerStats: {
      totalCustomers: 0,
      newCustomers: 0,
      returningCustomers: 0,
      averageSpending: 0
    }
  });
  const [selectedPeriod, setSelectedPeriod] = useState<'today' | 'week' | 'month'>('today');
  const [isLoading, setIsLoading] = useState(false);
  const [recentSales, setRecentSales] = useState<Sale[]>([]);

  useEffect(() => {
    loadPOSData();
  }, [selectedPeriod]);

  const loadPOSData = async () => {
    setIsLoading(true);
    try {
      const sales = salesStorage.load();
      const customers = customerStorage.load();
      
      // Filter sales based on selected period
      const periodStart = getPeriodStart(selectedPeriod);
      const filteredSales = sales.filter(sale => 
        new Date(sale.timestamp) >= periodStart
      );

      // Calculate today's stats
      const todaySales = sales.filter(sale => {
        const saleDate = new Date(sale.timestamp);
        const today = new Date();
        return saleDate.toDateString() === today.toDateString();
      });

      const todayRevenue = todaySales.reduce((sum, sale) => sum + sale.amount, 0);
      const todayTransactions = todaySales.length;
      const averageOrderValue = todaySales.length > 0 ? todayRevenue / todayTransactions : 0;

      // Calculate top selling items
      const itemCounts: { [key: string]: { quantity: number; revenue: number } } = {};
      filteredSales.forEach(sale => {
        sale.items.forEach(item => {
          if (!itemCounts[item.name]) {
            itemCounts[item.name] = { quantity: 0, revenue: 0 };
          }
          itemCounts[item.name].quantity += item.quantity;
          itemCounts[item.name].revenue += item.total;
        });
      });

      const topSellingItems = Object.entries(itemCounts)
        .map(([name, data]) => ({ name, ...data }))
        .sort((a, b) => b.quantity - a.quantity)
        .slice(0, 5);

      // Calculate hourly sales for today
      const hourlySales = Array.from({ length: 24 }, (_, hour) => {
        const hourSales = todaySales.filter(sale => {
          const saleHour = new Date(sale.timestamp).getHours();
          return saleHour === hour;
        });
        return {
          hour,
          revenue: hourSales.reduce((sum, sale) => sum + sale.amount, 0),
          transactions: hourSales.length
        };
      });

      // Payment method breakdown
      const paymentMethods: { [key: string]: { count: number; revenue: number } } = {};
      filteredSales.forEach(sale => {
        if (!paymentMethods[sale.paymentMethod]) {
          paymentMethods[sale.paymentMethod] = { count: 0, revenue: 0 };
        }
        paymentMethods[sale.paymentMethod].count += 1;
        paymentMethods[sale.paymentMethod].revenue += sale.amount;
      });

      const paymentMethodBreakdown = Object.entries(paymentMethods)
        .map(([method, data]) => ({ method: method.toUpperCase(), ...data }));

      // Customer stats
      const totalCustomers = customers.length;
      const newCustomers = customers.filter(customer => {
        const regDate = new Date(customer.registrationDate);
        return regDate >= subDays(new Date(), 30);
      }).length;
      const returningCustomers = customers.filter(customer => customer.totalOrders > 1).length;
      const averageSpending = totalCustomers > 0 
        ? customers.reduce((sum, customer) => sum + customer.totalSpent, 0) / totalCustomers 
        : 0;

      setStats({
        todayRevenue,
        todayTransactions,
        averageOrderValue,
        topSellingItems,
        hourlySales,
        paymentMethodBreakdown,
        customerStats: {
          totalCustomers,
          newCustomers,
          returningCustomers,
          averageSpending
        }
      });

      // Set recent sales
      setRecentSales(filteredSales.slice(0, 10));
    } catch (error) {
      console.error('Failed to load POS data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getPeriodStart = (period: string): Date => {
    const now = new Date();
    switch (period) {
      case 'today':
        return startOfDay(now);
      case 'week':
        return subDays(now, 7);
      case 'month':
        return subDays(now, 30);
      default:
        return startOfDay(now);
    }
  };

  const StatCard = ({ title, value, icon: Icon, change, color = 'text-foreground' }: any) => (
    <div className="bg-card p-6 rounded-lg shadow-md">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className={`text-2xl font-bold ${color}`}>{value}</p>
          {change && (
            <p className={`text-sm ${change > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {change > 0 ? '+' : ''}{change}% vs yesterday
            </p>
          )}
        </div>
        <Icon className="h-8 w-8 text-muted-foreground" />
      </div>
    </div>
  );

  const formatCurrency = (amount: number) => `$${amount.toFixed(2)}`;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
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
              POS Dashboard
            </h2>
            <p className="text-muted-foreground mt-1">
              Point of Sale analytics and performance metrics
            </p>
          </div>
          <div className="flex gap-2">
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value as any)}
              className="px-3 py-2 rounded-lg bg-background text-foreground shadow-sm border-0"
            >
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
            </select>
            <button
              onClick={loadPOSData}
              className="px-3 py-2 rounded-lg bg-background text-foreground hover:bg-muted shadow-sm border-0"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
            <button className="px-3 py-2 rounded-lg bg-background text-foreground hover:bg-muted shadow-sm border-0">
              <Download className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Today's Revenue"
          value={formatCurrency(stats.todayRevenue)}
          icon={DollarSign}
          change={12}
          color="text-green-600"
        />
        <StatCard
          title="Transactions"
          value={stats.todayTransactions}
          icon={ShoppingCart}
          change={8}
        />
        <StatCard
          title="Avg Order Value"
          value={formatCurrency(stats.averageOrderValue)}
          icon={TrendingUp}
          change={5}
        />
        <StatCard
          title="Total Customers"
          value={stats.customerStats.totalCustomers}
          icon={Users}
          change={15}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Selling Items */}
        <div className="bg-card p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-card-foreground mb-4 flex items-center gap-2">
            <Star className="h-5 w-5" />
            Top Selling Items
          </h3>
          <div className="space-y-3">
            {stats.topSellingItems.map((item, index) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold">
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {item.quantity} sold
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium">{formatCurrency(item.revenue)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Payment Methods */}
        <div className="bg-card p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-card-foreground mb-4 flex items-center gap-2">
            <Target className="h-5 w-5" />
            Payment Methods
          </h3>
          <div className="space-y-3">
            {stats.paymentMethodBreakdown.map((method) => (
              <div key={method.method} className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{method.method}</p>
                  <p className="text-sm text-muted-foreground">
                    {method.count} transactions
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium">{formatCurrency(method.revenue)}</p>
                  <p className="text-sm text-muted-foreground">
                    {((method.revenue / stats.todayRevenue) * 100).toFixed(1)}%
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Hourly Sales Chart */}
      <div className="bg-card p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold text-card-foreground mb-4 flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Hourly Sales Performance
        </h3>
        <div className="h-64">
          {stats.hourlySales.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.hourlySales}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--muted-foreground))" />
                <XAxis 
                  dataKey="hour" 
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  tickFormatter={(value) => `${value}:00`}
                />
                <YAxis 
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
                    name === 'revenue' ? 'Revenue' : 'Transactions'
                  ]}
                  labelFormatter={(label) => `Hour: ${label}:00`}
                />
                <Bar 
                  dataKey="revenue" 
                  fill="hsl(var(--primary))" 
                  radius={[2, 2, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center bg-muted/20 rounded-lg">
              <div className="text-center">
                <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                <p className="text-muted-foreground">No sales data available</p>
                <p className="text-sm text-muted-foreground">Sales will appear here once recorded</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recent Sales */}
      <div className="bg-card p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold text-card-foreground mb-4 flex items-center gap-2">
          <ShoppingCart className="h-5 w-5" />
          Recent Sales
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="" style={{ borderBottom: '1px solid #374151' }}>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Time</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Customer</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Items</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Amount</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Payment</th>
              </tr>
            </thead>
            <tbody>
              {recentSales.map((sale) => (
                <tr key={sale.id} className="hover:bg-muted/50" style={{ borderBottom: '1px solid #4b5563' }}>
                  <td className="py-3 px-4">
                    <div className="text-sm">
                      {format(new Date(sale.timestamp), 'HH:mm')}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="text-sm">
                      {sale.customerName || 'Walk-in'}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="text-sm">
                      {sale.items.length} item(s)
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-medium">
                      {formatCurrency(sale.amount)}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {sale.paymentMethod.toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Insights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-card p-6 rounded-lg shadow-md">
          <div className="flex items-center gap-3 mb-2">
            <Users className="h-5 w-5 text-blue-600" />
            <span className="font-semibold">New Customers</span>
          </div>
          <div className="text-2xl font-bold text-blue-600">
            {stats.customerStats.newCustomers}
          </div>
          <div className="text-sm text-muted-foreground">
            This month
          </div>
        </div>
        
        <div className="bg-card p-6 rounded-lg shadow-md">
          <div className="flex items-center gap-3 mb-2">
            <Star className="h-5 w-5 text-green-600" />
            <span className="font-semibold">Returning Customers</span>
          </div>
          <div className="text-2xl font-bold text-green-600">
            {stats.customerStats.returningCustomers}
          </div>
          <div className="text-sm text-muted-foreground">
            Repeat customers
          </div>
        </div>
        
        <div className="bg-card p-6 rounded-lg shadow-md">
          <div className="flex items-center gap-3 mb-2">
            <DollarSign className="h-5 w-5 text-purple-600" />
            <span className="font-semibold">Avg Customer Spend</span>
          </div>
          <div className="text-2xl font-bold text-purple-600">
            {formatCurrency(stats.customerStats.averageSpending)}
          </div>
          <div className="text-sm text-muted-foreground">
            Lifetime value
          </div>
        </div>
      </div>
    </div>
  );
};

export default POSDashboard;
