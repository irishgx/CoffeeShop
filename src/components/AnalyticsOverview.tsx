import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  DollarSign, 
  ShoppingCart, 
  Calendar, 
  Package,
  Target,
  Star,
  Clock,
  ArrowUp,
  ArrowDown,
  Minus
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { salesStorage } from '../utils/salesStorage';
import { customerStorage } from '../utils/customerStorage';
import { inventoryStorage } from '../utils/inventoryStorage';
import { eventsStorage } from '../utils/eventsStorage';
import { employeeStorage, shiftStorage } from '../utils/jsonStorage';
import { format, subDays, startOfMonth, endOfMonth, startOfDay, endOfDay, addDays } from 'date-fns';

interface AnalyticsOverviewData {
  // Revenue Metrics
  totalRevenue: number;
  todayRevenue: number;
  monthlyRevenue: number;
  revenueGrowth: number;
  
  // Customer Metrics
  totalCustomers: number;
  newCustomersThisMonth: number;
  customerRetentionRate: number;
  averageOrderValue: number;
  
  // Sales Metrics
  totalSales: number;
  todaySales: number;
  averageDailySales: number;
  
  // Inventory Metrics
  totalInventoryValue: number;
  lowStockItems: number;
  inventoryTurnover: number;
  
  // Staff Metrics
  totalEmployees: number;
  activeShifts: number;
  
  // Event Metrics
  totalEvents: number;
  upcomingEvents: number;
  
  // Chart Data
  dailyRevenue: Array<{ date: string; revenue: number; sales: number }>;
  customerSegments: Array<{ name: string; value: number; color: string }>;
  topSellingItems: Array<{ name: string; revenue: number; quantity: number }>;
}

const AnalyticsOverview: React.FC = () => {
  const [data, setData] = useState<AnalyticsOverviewData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState<'7d' | '30d' | '90d'>('30d');

  useEffect(() => {
    loadAnalyticsData();
  }, [selectedPeriod]);

  const loadAnalyticsData = async () => {
    setIsLoading(true);
    try {
      console.log('Loading analytics overview data...');
      const sales = salesStorage.load();
      const customers = customerStorage.load();
      const inventory = inventoryStorage.load();
      const events = eventsStorage.load();
      const employees = employeeStorage.load();
      const shifts = shiftStorage.load();
      
      console.log('Data loaded:', {
        sales: sales.length,
        customers: customers.length,
        inventory: inventory.length,
        events: events.length,
        employees: employees.length,
        shifts: shifts.length
      });

      // Calculate revenue metrics
      const totalRevenue = sales.reduce((sum, sale) => sum + sale.amount, 0);
      const today = new Date();
      const todaySales = sales.filter(sale => {
        const saleDate = new Date(sale.timestamp);
        return saleDate.toDateString() === today.toDateString();
      });
      const todayRevenue = todaySales.reduce((sum, sale) => sum + sale.amount, 0);

      const monthStart = startOfMonth(today);
      const monthEnd = endOfMonth(today);
      const monthlySales = sales.filter(sale => {
        const saleDate = new Date(sale.timestamp);
        return saleDate >= monthStart && saleDate <= monthEnd;
      });
      const monthlyRevenue = monthlySales.reduce((sum, sale) => sum + sale.amount, 0);

      // Calculate previous period for growth
      const periodStart = getPeriodStart(selectedPeriod);
      const previousPeriodStart = getPeriodStart(selectedPeriod === '7d' ? '7d' : selectedPeriod === '30d' ? '7d' : '30d');
      
      const currentPeriodRevenue = sales.filter(sale => {
        const saleDate = new Date(sale.timestamp);
        return saleDate >= periodStart;
      }).reduce((sum, sale) => sum + sale.amount, 0);

      const previousPeriodRevenue = sales.filter(sale => {
        const saleDate = new Date(sale.timestamp);
        return saleDate >= previousPeriodStart && saleDate < periodStart;
      }).reduce((sum, sale) => sum + sale.amount, 0);

      const revenueGrowth = previousPeriodRevenue > 0 
        ? ((currentPeriodRevenue - previousPeriodRevenue) / previousPeriodRevenue) * 100 
        : 0;

      // Calculate customer metrics
      const totalCustomers = customers.length;
      const newCustomersThisMonth = customers.filter(customer => {
        const regDate = new Date(customer.registrationDate);
        return regDate >= monthStart;
      }).length;

      const thirtyDaysAgo = subDays(today, 30);
      const activeCustomers = customers.filter(customer => {
        const lastLogin = customer.lastLoginDate ? new Date(customer.lastLoginDate) : new Date(customer.registrationDate);
        return lastLogin >= thirtyDaysAgo;
      }).length;
      const customerRetentionRate = totalCustomers > 0 ? (activeCustomers / totalCustomers) * 100 : 0;

      const averageOrderValue = sales.length > 0 ? totalRevenue / sales.length : 0;

      // Calculate sales metrics
      const totalSales = sales.length;
      const todaySalesCount = todaySales.length;
      const daysInPeriod = selectedPeriod === '7d' ? 7 : selectedPeriod === '30d' ? 30 : 90;
      const averageDailySales = currentPeriodRevenue / daysInPeriod;

      // Calculate inventory metrics
      const totalInventoryValue = inventory.reduce((sum, item) => sum + (item.currentStock * item.costPerUnit), 0);
      const lowStockItems = inventory.filter(item => item.currentStock <= item.minStock).length;
      const inventoryTurnover = totalInventoryValue > 0 ? (currentPeriodRevenue / totalInventoryValue) * 100 : 0;

      // Calculate staff metrics
      const totalEmployees = employees.length;
      const activeShifts = shifts.filter(shift => {
        const shiftDate = new Date(shift.start);
        return shiftDate.toDateString() === today.toDateString();
      }).length;

      // Calculate event metrics
      const totalEvents = events.length;
      const upcomingEvents = events.filter(event => new Date(event.start) > today).length;

      // Generate chart data
      const dailyRevenue = generateDailyRevenueData(selectedPeriod, sales);
      const customerSegments = generateCustomerSegments(customers);
      const topSellingItems = generateTopSellingItems(sales);

      setData({
        totalRevenue,
        todayRevenue,
        monthlyRevenue,
        revenueGrowth,
        totalCustomers,
        newCustomersThisMonth,
        customerRetentionRate,
        averageOrderValue,
        totalSales,
        todaySales: todaySalesCount,
        averageDailySales,
        totalInventoryValue,
        lowStockItems,
        inventoryTurnover,
        totalEmployees,
        activeShifts,
        totalEvents,
        upcomingEvents,
        dailyRevenue,
        customerSegments,
        topSellingItems
      });
    } catch (error) {
      console.error('Failed to load analytics data:', error);
      // Set empty data instead of leaving it null
      setData({
        totalRevenue: 0,
        todayRevenue: 0,
        monthlyRevenue: 0,
        revenueGrowth: 0,
        totalCustomers: 0,
        newCustomersThisMonth: 0,
        customerRetentionRate: 0,
        averageOrderValue: 0,
        totalSales: 0,
        todaySales: 0,
        averageDailySales: 0,
        totalInventoryValue: 0,
        lowStockItems: 0,
        inventoryTurnover: 0,
        totalEmployees: 0,
        activeShifts: 0,
        totalEvents: 0,
        upcomingEvents: 0,
        dailyRevenue: [],
        customerSegments: [],
        topSellingItems: []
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
      default: return subDays(now, 30);
    }
  };

  const generateDailyRevenueData = (period: string, sales: any[]) => {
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
      
      const daySales = sales.filter(sale => {
        const saleDate = new Date(sale.timestamp);
        return saleDate >= dayStart && saleDate <= dayEnd;
      });
      
      return {
        date: format(day, 'MMM dd'),
        revenue: daySales.reduce((sum, sale) => sum + sale.amount, 0),
        sales: daySales.length
      };
    });
  };

  const generateCustomerSegments = (customers: any[]) => {
    const vip = customers.filter(c => c.totalSpent > 500).length;
    const regular = customers.filter(c => c.totalOrders > 10 && c.totalSpent <= 500).length;
    const newCustomers = customers.filter(c => {
      const regDate = new Date(c.registrationDate);
      return regDate >= subDays(new Date(), 30);
    }).length;
    const atRisk = customers.filter(c => {
      const lastLogin = c.lastLoginDate ? new Date(c.lastLoginDate) : new Date(c.registrationDate);
      return lastLogin < subDays(new Date(), 30) && c.totalOrders > 0;
    }).length;

    return [
      { name: 'VIP', value: vip, color: '#8B5CF6' },
      { name: 'Regular', value: regular, color: '#3B82F6' },
      { name: 'New', value: newCustomers, color: '#10B981' },
      { name: 'At Risk', value: atRisk, color: '#F59E0B' }
    ];
  };

  const generateTopSellingItems = (sales: any[]) => {
    const itemCounts: { [key: string]: { revenue: number; quantity: number } } = {};
    
    sales.forEach(sale => {
      sale.items.forEach((item: any) => {
        if (!itemCounts[item.name]) {
          itemCounts[item.name] = { revenue: 0, quantity: 0 };
        }
        itemCounts[item.name].revenue += item.total;
        itemCounts[item.name].quantity += item.quantity;
      });
    });

    return Object.entries(itemCounts)
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
  };

  const getGrowthIcon = (value: number) => {
    if (value > 0) return <ArrowUp className="h-4 w-4 text-green-600" />;
    if (value < 0) return <ArrowDown className="h-4 w-4 text-red-600" />;
    return <Minus className="h-4 w-4 text-gray-600" />;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-8">
        <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground">Loading analytics data...</p>
        <p className="text-sm text-muted-foreground mt-2">Please check the console for any errors</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Analytics Overview</h2>
          <p className="text-muted-foreground">Key performance indicators and business insights</p>
        </div>
        <div className="flex items-center space-x-2">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value as '7d' | '30d' | '90d')}
            className="px-3 py-2 border border-input rounded-lg bg-background text-foreground"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-card p-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Revenue</p>
              <p className="text-2xl font-bold text-foreground">{formatCurrency(data.totalRevenue)}</p>
              <div className="flex items-center mt-1">
                {getGrowthIcon(data.revenueGrowth)}
                <span className={`text-sm ml-1 ${data.revenueGrowth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatPercentage(data.revenueGrowth)}
                </span>
              </div>
            </div>
            <DollarSign className="h-8 w-8 text-green-600" />
          </div>
        </div>

        <div className="bg-card p-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Customers</p>
              <p className="text-2xl font-bold text-foreground">{data.totalCustomers}</p>
              <p className="text-sm text-muted-foreground mt-1">
                +{data.newCustomersThisMonth} this month
              </p>
            </div>
            <Users className="h-8 w-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-card p-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Average Order Value</p>
              <p className="text-2xl font-bold text-foreground">{formatCurrency(data.averageOrderValue)}</p>
              <p className="text-sm text-muted-foreground mt-1">
                {data.totalSales} total orders
              </p>
            </div>
            <ShoppingCart className="h-8 w-8 text-purple-600" />
          </div>
        </div>

        <div className="bg-card p-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Customer Retention</p>
              <p className="text-2xl font-bold text-foreground">{data.customerRetentionRate.toFixed(1)}%</p>
              <p className="text-sm text-muted-foreground mt-1">
                Active customers
              </p>
            </div>
            <Target className="h-8 w-8 text-orange-600" />
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Trend Chart */}
        <div className="bg-card p-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-300">
          <h3 className="text-lg font-semibold text-foreground mb-4">Revenue Trend</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.dailyRevenue}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--muted-foreground))" />
                <XAxis 
                  dataKey="date" 
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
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
                  formatter={(value: number) => [formatCurrency(value), 'Revenue']}
                />
                <Line 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="hsl(var(--primary))" 
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Customer Segments Chart */}
        <div className="bg-card p-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-300">
          <h3 className="text-lg font-semibold text-foreground mb-4">Customer Segments</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.customerSegments}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {data.customerSegments.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '6px',
                    color: 'hsl(var(--foreground))'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-4 mt-4">
            {data.customerSegments.map((segment) => (
              <div key={segment.name} className="flex items-center space-x-2">
                <div 
                  className="w-3 h-3 rounded-full" 
                  style={{ backgroundColor: segment.color }}
                />
                <span className="text-sm text-muted-foreground">
                  {segment.name}: {segment.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Additional Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-card p-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-300">
          <div className="flex items-center space-x-3">
            <Package className="h-6 w-6 text-blue-600" />
            <div>
              <p className="text-sm font-medium text-muted-foreground">Inventory Value</p>
              <p className="text-lg font-bold text-foreground">{formatCurrency(data.totalInventoryValue)}</p>
            </div>
          </div>
        </div>

        <div className="bg-card p-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-300">
          <div className="flex items-center space-x-3">
            <Target className="h-6 w-6 text-red-600" />
            <div>
              <p className="text-sm font-medium text-muted-foreground">Low Stock Items</p>
              <p className="text-lg font-bold text-foreground">{data.lowStockItems}</p>
            </div>
          </div>
        </div>

        <div className="bg-card p-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-300">
          <div className="flex items-center space-x-3">
            <Users className="h-6 w-6 text-green-600" />
            <div>
              <p className="text-sm font-medium text-muted-foreground">Active Staff</p>
              <p className="text-lg font-bold text-foreground">{data.activeShifts}/{data.totalEmployees}</p>
            </div>
          </div>
        </div>

        <div className="bg-card p-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-300">
          <div className="flex items-center space-x-3">
            <Calendar className="h-6 w-6 text-purple-600" />
            <div>
              <p className="text-sm font-medium text-muted-foreground">Upcoming Events</p>
              <p className="text-lg font-bold text-foreground">{data.upcomingEvents}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Top Selling Items */}
      <div className="bg-card p-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-300">
        <h3 className="text-lg font-semibold text-foreground mb-4">Top Selling Items</h3>
        <div className="space-y-3">
          {data.topSellingItems.map((item, index) => (
            <div key={item.name} className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                  <span className="text-sm font-bold text-primary">#{index + 1}</span>
                </div>
                <div>
                  <p className="font-medium text-foreground">{item.name}</p>
                  <p className="text-sm text-muted-foreground">{item.quantity} sold</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-foreground">{formatCurrency(item.revenue)}</p>
                <p className="text-sm text-muted-foreground">revenue</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsOverview;
