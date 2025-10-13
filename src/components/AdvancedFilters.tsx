import React, { useState, useEffect } from 'react';
import { Calendar, Filter, X, Search, Users, Clock, MapPin, Coffee } from 'lucide-react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

export interface FilterOptions {
  searchTerm: string;
  dateRange: {
    start: Date | null;
    end: Date | null;
  };
  eventTypes: string[];
  status: string[];
  locations: string[];
  customerTypes: string[];
  sortBy: 'date' | 'title' | 'customer' | 'status';
  sortOrder: 'asc' | 'desc';
}

interface AdvancedFiltersProps {
  onFiltersChange: (filters: FilterOptions) => void;
  onClose?: () => void;
  className?: string;
}

const eventTypes = [
  { id: 'weddings', name: 'Weddings', icon: '💒' },
  { id: 'corporate', name: 'Corporate Events', icon: '🏢' },
  { id: 'private', name: 'Private Parties', icon: '🎉' },
  { id: 'community', name: 'Community Events', icon: '🏘️' },
  { id: 'other', name: 'Other', icon: '📅' }
];

const statusOptions = [
  { id: 'pending', name: 'Pending', color: 'bg-yellow-100 text-yellow-800' },
  { id: 'approved', name: 'Approved', color: 'bg-green-100 text-green-800' },
  { id: 'rejected', name: 'Rejected', color: 'bg-red-100 text-red-800' },
  { id: 'completed', name: 'Completed', color: 'bg-blue-100 text-blue-800' }
];

const customerTypes = [
  { id: 'new', name: 'New Customers' },
  { id: 'returning', name: 'Returning Customers' },
  { id: 'vip', name: 'VIP Customers' },
  { id: 'corporate', name: 'Corporate Clients' }
];

const AdvancedFilters: React.FC<AdvancedFiltersProps> = ({ 
  onFiltersChange, 
  onClose, 
  className = '' 
}) => {
  const [filters, setFilters] = useState<FilterOptions>({
    searchTerm: '',
    dateRange: {
      start: null,
      end: null
    },
    eventTypes: [],
    status: [],
    locations: [],
    customerTypes: [],
    sortBy: 'date',
    sortOrder: 'desc'
  });

  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    onFiltersChange(filters);
  }, [filters, onFiltersChange]);

  const handleInputChange = (field: keyof FilterOptions, value: any) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const handleArrayToggle = (field: 'eventTypes' | 'status' | 'locations' | 'customerTypes', value: string) => {
    setFilters(prev => ({
      ...prev,
      [field]: prev[field].includes(value)
        ? prev[field].filter(item => item !== value)
        : [...prev[field], value]
    }));
  };

  const clearFilters = () => {
    setFilters({
      searchTerm: '',
      dateRange: {
        start: null,
        end: null
      },
      eventTypes: [],
      status: [],
      locations: [],
      customerTypes: [],
      sortBy: 'date',
      sortOrder: 'desc'
    });
  };

  const hasActiveFilters = () => {
    return (
      filters.searchTerm ||
      filters.dateRange.start ||
      filters.dateRange.end ||
      filters.eventTypes.length > 0 ||
      filters.status.length > 0 ||
      filters.locations.length > 0 ||
      filters.customerTypes.length > 0
    );
  };

  return (
    <div className={`bg-card border border-muted-foreground/20 rounded-lg shadow-sm ${className}`}>
      {/* Filter Header */}
      <div className="p-4 border-b border-muted-foreground/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Filter className="h-5 w-5 text-muted-foreground" />
            <h3 className="text-lg font-semibold text-card-foreground">Advanced Filters</h3>
            {hasActiveFilters() && (
              <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">
                {[
                  filters.searchTerm && 'Search',
                  filters.dateRange.start && 'Date',
                  filters.eventTypes.length > 0 && 'Types',
                  filters.status.length > 0 && 'Status',
                  filters.locations.length > 0 && 'Locations',
                  filters.customerTypes.length > 0 && 'Customers'
                ].filter(Boolean).length} active
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {hasActiveFilters() && (
              <button
                onClick={clearFilters}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Clear all
              </button>
            )}
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              {isExpanded ? '−' : '+'}
            </button>
            {onClose && (
              <button
                onClick={onClose}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filter Content */}
      {isExpanded && (
        <div className="p-4 space-y-6">
          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              <Search className="h-4 w-4 inline mr-1" />
              Search
            </label>
            <input
              type="text"
              value={filters.searchTerm}
              onChange={(e) => handleInputChange('searchTerm', e.target.value)}
              placeholder="Search events, customers, or descriptions..."
              className="w-full px-3 py-2 border border-muted-foreground/30 rounded-lg bg-background text-foreground"
            />
          </div>

          {/* Date Range */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              <Calendar className="h-4 w-4 inline mr-1" />
              Date Range
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-muted-foreground mb-1">From</label>
                <DatePicker
                  selected={filters.dateRange.start}
                  onChange={(date) => handleInputChange('dateRange', { ...filters.dateRange, start: date })}
                  dateFormat="MMM dd, yyyy"
                  className="w-full px-3 py-2 border border-muted-foreground/30 rounded-lg bg-background text-foreground"
                  placeholderText="Select start date"
                />
              </div>
              <div>
                <label className="block text-xs text-muted-foreground mb-1">To</label>
                <DatePicker
                  selected={filters.dateRange.end}
                  onChange={(date) => handleInputChange('dateRange', { ...filters.dateRange, end: date })}
                  dateFormat="MMM dd, yyyy"
                  minDate={filters.dateRange.start}
                  className="w-full px-3 py-2 border border-muted-foreground/30 rounded-lg bg-background text-foreground"
                  placeholderText="Select end date"
                />
              </div>
            </div>
          </div>

          {/* Event Types */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              <Coffee className="h-4 w-4 inline mr-1" />
              Event Types
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {eventTypes.map(type => (
                <button
                  key={type.id}
                  onClick={() => handleArrayToggle('eventTypes', type.id)}
                  className={`p-2 text-sm rounded-lg border transition-colors flex items-center gap-2 ${
                    filters.eventTypes.includes(type.id)
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-background text-foreground border-muted-foreground/30 hover:bg-muted'
                  }`}
                >
                  <span>{type.icon}</span>
                  <span>{type.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              <Clock className="h-4 w-4 inline mr-1" />
              Status
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {statusOptions.map(status => (
                <button
                  key={status.id}
                  onClick={() => handleArrayToggle('status', status.id)}
                  className={`p-2 text-sm rounded-lg border transition-colors flex items-center gap-2 ${
                    filters.status.includes(status.id)
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-background text-foreground border-muted-foreground/30 hover:bg-muted'
                  }`}
                >
                  <span className={`px-2 py-1 rounded-full text-xs ${status.color}`}>
                    {status.name}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Locations */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              <MapPin className="h-4 w-4 inline mr-1" />
              Locations
            </label>
            <div className="space-y-2">
              {['Main Location', 'Event Hall', 'Outdoor Patio', 'Private Room', 'Mobile Service'].map(location => (
                <label key={location} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={filters.locations.includes(location)}
                    onChange={() => handleArrayToggle('locations', location)}
                    className="mr-2"
                  />
                  <span className="text-sm text-foreground">{location}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Customer Types */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              <Users className="h-4 w-4 inline mr-1" />
              Customer Types
            </label>
            <div className="grid grid-cols-2 gap-2">
              {customerTypes.map(type => (
                <button
                  key={type.id}
                  onClick={() => handleArrayToggle('customerTypes', type.id)}
                  className={`p-2 text-sm rounded-lg border transition-colors ${
                    filters.customerTypes.includes(type.id)
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-background text-foreground border-muted-foreground/30 hover:bg-muted'
                  }`}
                >
                  {type.name}
                </button>
              ))}
            </div>
          </div>

          {/* Sort Options */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Sort By
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <select
                  value={filters.sortBy}
                  onChange={(e) => handleInputChange('sortBy', e.target.value)}
                  className="w-full px-3 py-2 border border-muted-foreground/30 rounded-lg bg-background text-foreground"
                >
                  <option value="date">Date</option>
                  <option value="title">Title</option>
                  <option value="customer">Customer</option>
                  <option value="status">Status</option>
                </select>
              </div>
              <div>
                <select
                  value={filters.sortOrder}
                  onChange={(e) => handleInputChange('sortOrder', e.target.value)}
                  className="w-full px-3 py-2 border border-muted-foreground/30 rounded-lg bg-background text-foreground"
                >
                  <option value="desc">Descending</option>
                  <option value="asc">Ascending</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdvancedFilters;
