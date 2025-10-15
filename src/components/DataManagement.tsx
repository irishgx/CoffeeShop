import React, { useRef, useState, useEffect } from 'react';
import { Download, Upload, Database, Trash2, AlertTriangle, CheckCircle, RefreshCw, FileText, Users, ShoppingCart, Package, Calendar, Quote } from 'lucide-react';
import { exportData, importData, employeeStorage, shiftStorage } from '../utils/jsonStorage';
import { salesStorage } from '../utils/salesStorage';
import { customerStorage } from '../utils/customerStorage';
import { inventoryStorage } from '../utils/inventoryStorage';
import { userStorage } from '../utils/userStorage';
import { eventsStorage } from '../utils/eventsStorage';
import { quoteStorage } from '../utils/quoteStorage';
import { toast } from 'react-hot-toast';

export const DataManagement: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    try {
      exportData();
      toast.success('Data exported successfully!');
    } catch (error) {
      console.error('Export failed:', error);
      toast.error('Failed to export data');
    }
  };

  const handleImport = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      await importData(file);
      toast.success('Data imported successfully!');
      // Reload the page to refresh all data
      window.location.reload();
    } catch (error) {
      console.error('Import failed:', error);
      toast.error('Failed to import data. Please check the file format.');
    }

    // Reset the file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClearData = () => {
    if (window.confirm('Are you sure you want to clear all data? This will remove all employees, shifts, sales, customers, inventory, users, events, and quotes. This action cannot be undone.')) {
      try {
        employeeStorage.save([]);
        shiftStorage.save([]);
        salesStorage.save([]);
        customerStorage.save([]);
        inventoryStorage.save([]);
        userStorage.save([]);
        eventsStorage.save([]);
        quoteStorage.save([]);
        toast.success('All data cleared successfully!');
        // Reload the page to refresh all data
        window.location.reload();
      } catch (error) {
        console.error('Clear data failed:', error);
        toast.error('Failed to clear data');
      }
    }
  };

  const getDataStats = () => {
    try {
      const employees = employeeStorage.load();
      const shifts = shiftStorage.load();
      const sales = salesStorage.load();
      const customers = customerStorage.load();
      const inventory = inventoryStorage.load();
      const users = userStorage.load();
      const events = eventsStorage.load();
      const quotes = quoteStorage.load();
      
      // Calculate total revenue from sales
      const totalRevenue = sales.reduce((sum, sale) => sum + sale.amount, 0);
      
      // Calculate total customer spending
      const totalCustomerSpending = customers.reduce((sum, customer) => sum + customer.totalSpent, 0);
      
    // Calculate inventory value
    const inventoryValue = inventory.reduce((sum, item) => sum + (item.currentStock * item.costPerUnit), 0);
      
      // Calculate data size
      const allData = { employees, shifts, sales, customers, inventory, users, events, quotes };
      const totalSize = JSON.stringify(allData).length;
      
      return {
        employeeCount: employees.length,
        shiftCount: shifts.length,
        salesCount: sales.length,
        customerCount: customers.length,
        inventoryCount: inventory.length,
        userCount: users.length,
        eventsCount: events.length,
        quotesCount: quotes.length,
        totalRevenue,
        totalCustomerSpending,
        inventoryValue,
        totalSize,
        lastUpdated: new Date().toISOString()
      };
    } catch (error) {
      console.error('Failed to load data stats:', error);
      return {
        employeeCount: 0,
        shiftCount: 0,
        salesCount: 0,
        customerCount: 0,
        inventoryCount: 0,
        userCount: 0,
        eventsCount: 0,
        quotesCount: 0,
        totalRevenue: 0,
        totalCustomerSpending: 0,
        inventoryValue: 0,
        totalSize: 0,
        lastUpdated: new Date().toISOString()
      };
    }
  };

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [stats, setStats] = useState(getDataStats());

  const refreshStats = async () => {
    setIsRefreshing(true);
    try {
      const newStats = getDataStats();
      setStats(newStats);
      toast.success('Data refreshed successfully!');
    } catch (error) {
      toast.error('Failed to refresh data');
    } finally {
      setIsRefreshing(false);
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Database className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-foreground">Data Management</h2>
            <p className="text-muted-foreground">Manage and backup your business data</p>
          </div>
        </div>
        <button
          onClick={refreshStats}
          disabled={isRefreshing}
          className="flex items-center space-x-2 px-4 py-2 bg-muted hover:bg-muted/80 rounded-lg transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span className="text-sm font-medium">Refresh</span>
        </button>
      </div>

      {/* Data Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-card p-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Records</p>
              <p className="text-2xl font-bold text-foreground">
                {stats.employeeCount + stats.shiftCount + stats.salesCount + stats.customerCount + stats.inventoryCount + stats.userCount + stats.eventsCount + stats.quotesCount}
              </p>
            </div>
            <FileText className="h-8 w-8 text-primary/60" />
          </div>
        </div>

        <div className="bg-card p-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Revenue</p>
              <p className="text-2xl font-bold text-foreground">{formatCurrency(stats.totalRevenue)}</p>
            </div>
            <ShoppingCart className="h-8 w-8 text-green-600" />
          </div>
        </div>

        <div className="bg-card p-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Inventory Value</p>
              <p className="text-2xl font-bold text-foreground">{formatCurrency(stats.inventoryValue)}</p>
            </div>
            <Package className="h-8 w-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-card p-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Data Size</p>
              <p className="text-2xl font-bold text-foreground">{formatBytes(stats.totalSize)}</p>
            </div>
            <Database className="h-8 w-8 text-purple-600" />
          </div>
        </div>
      </div>

      {/* Detailed Data Statistics */}
      <div className="bg-card p-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-300">
        <h3 className="text-lg font-semibold text-foreground mb-4">Data Breakdown</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
          <div className="text-center">
            <Users className="h-6 w-6 text-primary mx-auto mb-2" />
            <div className="text-xl font-bold text-foreground">{stats.employeeCount}</div>
            <div className="text-xs text-muted-foreground">Employees</div>
          </div>
          <div className="text-center">
            <Calendar className="h-6 w-6 text-blue-600 mx-auto mb-2" />
            <div className="text-xl font-bold text-foreground">{stats.shiftCount}</div>
            <div className="text-xs text-muted-foreground">Shifts</div>
          </div>
          <div className="text-center">
            <ShoppingCart className="h-6 w-6 text-green-600 mx-auto mb-2" />
            <div className="text-xl font-bold text-foreground">{stats.salesCount}</div>
            <div className="text-xs text-muted-foreground">Sales</div>
          </div>
          <div className="text-center">
            <Users className="h-6 w-6 text-orange-600 mx-auto mb-2" />
            <div className="text-xl font-bold text-foreground">{stats.customerCount}</div>
            <div className="text-xs text-muted-foreground">Customers</div>
          </div>
          <div className="text-center">
            <Package className="h-6 w-6 text-purple-600 mx-auto mb-2" />
            <div className="text-xl font-bold text-foreground">{stats.inventoryCount}</div>
            <div className="text-xs text-muted-foreground">Inventory</div>
          </div>
          <div className="text-center">
            <Users className="h-6 w-6 text-indigo-600 mx-auto mb-2" />
            <div className="text-xl font-bold text-foreground">{stats.userCount}</div>
            <div className="text-xs text-muted-foreground">Users</div>
          </div>
          <div className="text-center">
            <Calendar className="h-6 w-6 text-pink-600 mx-auto mb-2" />
            <div className="text-xl font-bold text-foreground">{stats.eventsCount}</div>
            <div className="text-xs text-muted-foreground">Events</div>
          </div>
          <div className="text-center">
            <Quote className="h-6 w-6 text-teal-600 mx-auto mb-2" />
            <div className="text-xl font-bold text-foreground">{stats.quotesCount}</div>
            <div className="text-xs text-muted-foreground">Quotes</div>
          </div>
        </div>
      </div>

      {/* Information Section */}
      <div className="bg-muted/50 p-6 rounded-lg">
        <h4 className="text-lg font-semibold text-foreground mb-3">What data is managed?</h4>
        <p className="text-muted-foreground mb-4">
          This tool manages all your business data stored locally in your browser, including:
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Users className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">Employee Data</span>
            </div>
            <p className="text-xs text-muted-foreground ml-6">Names, contact information, roles, and assigned colors</p>
            
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-medium">Shift Schedules</span>
            </div>
            <p className="text-xs text-muted-foreground ml-6">All employee shifts, work times, and schedule assignments</p>
            
            <div className="flex items-center space-x-2">
              <ShoppingCart className="h-4 w-4 text-green-600" />
              <span className="text-sm font-medium">Sales Data</span>
            </div>
            <p className="text-xs text-muted-foreground ml-6">Transaction records, revenue, and payment information</p>
            
            <div className="flex items-center space-x-2">
              <Users className="h-4 w-4 text-orange-600" />
              <span className="text-sm font-medium">Customer Data</span>
            </div>
            <p className="text-xs text-muted-foreground ml-6">Customer profiles, spending history, and contact information</p>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Package className="h-4 w-4 text-purple-600" />
              <span className="text-sm font-medium">Inventory Data</span>
            </div>
            <p className="text-xs text-muted-foreground ml-6">Product stock levels, pricing, and supplier information</p>
            
            <div className="flex items-center space-x-2">
              <Users className="h-4 w-4 text-indigo-600" />
              <span className="text-sm font-medium">User Accounts</span>
            </div>
            <p className="text-xs text-muted-foreground ml-6">System users, roles, and authentication data</p>
            
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4 text-pink-600" />
              <span className="text-sm font-medium">Event Data</span>
            </div>
            <p className="text-xs text-muted-foreground ml-6">Coffee shop events, bookings, and calendar information</p>
            
            <div className="flex items-center space-x-2">
              <Quote className="h-4 w-4 text-teal-600" />
              <span className="text-sm font-medium">Quote Requests</span>
            </div>
            <p className="text-xs text-muted-foreground ml-6">Customer inquiries and quote management data</p>
          </div>
        </div>
        
        <div className="mt-4 p-4 bg-background/50 rounded-lg border-l-4 border-amber-500">
          <div className="flex items-start space-x-2">
            <AlertTriangle className="h-5 w-5 text-amber-500 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-foreground">Important Note</p>
              <p className="text-xs text-muted-foreground mt-1">
                All data is stored locally in your browser. Export regularly to prevent data loss, 
                and use import to restore data on different devices or after clearing browser data.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-card p-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-300">
          <div className="text-center">
            <div className="p-3 bg-blue-100 rounded-full w-fit mx-auto mb-4">
              <Download className="h-6 w-6 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Export Data</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Download all your data as a JSON file for backup purposes
            </p>
            <button
              onClick={handleExport}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
            >
              Export All Data
            </button>
          </div>
        </div>

        <div className="bg-card p-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-300">
          <div className="text-center">
            <div className="p-3 bg-green-100 rounded-full w-fit mx-auto mb-4">
              <Upload className="h-6 w-6 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Import Data</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Upload a previously exported JSON file to restore your data
            </p>
            <button
              onClick={handleImport}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
            >
              Import Data
            </button>
          </div>
        </div>

        <div className="bg-card p-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-300">
          <div className="text-center">
            <div className="p-3 bg-red-100 rounded-full w-fit mx-auto mb-4">
              <Trash2 className="h-6 w-6 text-red-600" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Clear All Data</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Remove all data from the system. This action cannot be undone.
            </p>
            <button
              onClick={handleClearData}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
            >
              Clear All Data
            </button>
          </div>
        </div>
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
};
