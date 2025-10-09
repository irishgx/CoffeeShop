import React, { useRef } from 'react';
import { Download, Upload, Database, Trash2 } from 'lucide-react';
import { exportData, importData, employeeStorage, shiftStorage } from '../utils/jsonStorage';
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
    if (window.confirm('Are you sure you want to clear all data? This will remove all employees, shifts, events, and quotes. This action cannot be undone.')) {
      try {
        employeeStorage.save([]);
        shiftStorage.save([]);
        localStorage.removeItem('coffee-events');
        localStorage.removeItem('coffee-quotes');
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
    const employees = employeeStorage.load();
    const shifts = shiftStorage.load();
    
    // Try to load events and quotes data
    let eventsCount = 0;
    let quotesCount = 0;
    try {
      const events = JSON.parse(localStorage.getItem('coffee-events') || '[]');
      const quotes = JSON.parse(localStorage.getItem('coffee-quotes') || '[]');
      eventsCount = events.length;
      quotesCount = quotes.length;
    } catch (error) {
      console.warn('Could not load events or quotes data:', error);
    }
    
    return {
      employeeCount: employees.length,
      shiftCount: shifts.length,
      eventsCount,
      quotesCount,
      totalSize: JSON.stringify({ employees, shifts }).length
    };
  };

  const stats = getDataStats();

  return (
    <div className="bg-card rounded-lg shadow-md border-input p-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Database className="h-5 w-5 text-primary" />
          <h3 className="text-lg font-semibold text-card-foreground">Data Management</h3>
        </div>
      </div>

      {/* Information Section */}
      <div className="mb-6 p-4 bg-muted/50 rounded-lg">
        <h4 className="text-sm font-semibold text-card-foreground mb-2">What data is managed?</h4>
        <p className="text-sm text-muted-foreground mb-3">
          This tool manages all your business data stored locally in your browser, including:
        </p>
        <ul className="text-sm text-muted-foreground space-y-1 ml-4">
          <li className="flex items-center">
            <span className="w-1.5 h-1.5 bg-primary rounded-full mr-2"></span>
            <strong>Employee Data:</strong> Names, contact information, roles, and assigned colors
          </li>
          <li className="flex items-center">
            <span className="w-1.5 h-1.5 bg-primary rounded-full mr-2"></span>
            <strong>Shift Schedules:</strong> All employee shifts, work times, and schedule assignments
          </li>
          <li className="flex items-center">
            <span className="w-1.5 h-1.5 bg-primary rounded-full mr-2"></span>
            <strong>Event Data:</strong> Coffee shop events, bookings, and calendar information
          </li>
          <li className="flex items-center">
            <span className="w-1.5 h-1.5 bg-primary rounded-full mr-2"></span>
            <strong>Quote Requests:</strong> Customer inquiries and quote management data
          </li>
        </ul>
        <div className="mt-3 p-3 bg-background/50 rounded">
          <p className="text-xs text-muted-foreground">
            <strong>Note:</strong> All data is stored locally in your browser. Export regularly to prevent data loss, 
            and use import to restore data on different devices or after clearing browser data.
          </p>
        </div>
      </div>

      {/* Data Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        <div className="bg-muted rounded-lg p-3">
          <div className="text-xl font-bold text-primary">{stats.employeeCount}</div>
          <div className="text-xs text-muted-foreground">Employees</div>
        </div>
        <div className="bg-muted rounded-lg p-3">
          <div className="text-xl font-bold text-primary">{stats.shiftCount}</div>
          <div className="text-xs text-muted-foreground">Shifts</div>
        </div>
        <div className="bg-muted rounded-lg p-3">
          <div className="text-xl font-bold text-primary">{stats.eventsCount}</div>
          <div className="text-xs text-muted-foreground">Events</div>
        </div>
        <div className="bg-muted rounded-lg p-3">
          <div className="text-xl font-bold text-primary">{stats.quotesCount}</div>
          <div className="text-xs text-muted-foreground">Quotes</div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <button
            onClick={handleExport}
            className="group w-full inline-flex items-center justify-center px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 shadow-md"
          >
            <Download className="h-5 w-5 mr-2 text-white transition-transform duration-300 ease-in-out group-hover:scale-110 group-hover:translate-y-[-1px] group-hover:text-blue-100" />
            <span>Export Data</span>
          </button>
          <p className="mt-2 text-xs text-muted-foreground text-center">
            Download data as JSON for backup
          </p>
        </div>

        <div className="flex-1">
          <button
            onClick={handleImport}
            className="group w-full inline-flex items-center justify-center px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-green-600 hover:bg-green-700 active:bg-green-800 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-all duration-200 shadow-md"
          >
            <Upload className="h-5 w-5 mr-2 text-white transition-transform duration-300 ease-in-out group-hover:scale-110 group-hover:translate-y-[-1px] group-hover:text-green-100" />
            <span>Import Data</span>
          </button>
          <p className="mt-2 text-xs text-muted-foreground text-center">
            Upload JSON file to restore data
          </p>
        </div>

        <div className="flex-1">
          <button
            onClick={handleClearData}
            className="group w-full inline-flex items-center justify-center px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-red-600 hover:bg-red-700 active:bg-red-800 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-all duration-200 shadow-md"
          >
            <Trash2 className="h-5 w-5 mr-2 text-white transition-transform duration-300 ease-in-out group-hover:scale-110 group-hover:translate-y-[-1px] group-hover:text-red-100" />
            <span>Clear Data</span>
          </button>
          <p className="mt-2 text-xs text-muted-foreground text-center">
            Remove all data (use with caution)
          </p>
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
