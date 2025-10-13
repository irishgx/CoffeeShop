import React, { useState, useEffect, useMemo, useCallback } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { 
  Plus, 
  Download, 
  Upload, 
  Edit, 
  Trash2, 
  Calendar,
  Clock,
  MapPin,
  Users,
  Coffee,
  Mail, 
  Phone, 
  MessageSquare, 
  DollarSign,
  CheckCircle,
  XCircle,
  AlertCircle,
  Eye,
  Search,
  Briefcase,
  Gift,
  Repeat,
  Filter
} from 'lucide-react';
import { eventsStorage, exportEventsData, importEventsData, type CoffeeEvent } from '../utils/eventsStorage';
import { quoteStorage, exportQuotesData, importQuotesData, type QuoteRequest } from '../utils/quoteStorage';
import EventModal from './calendar/EventModal';
import EventPopover from './calendar/EventPopover';
import ManualEventForm from './ManualEventForm';
import QuoteModal from './QuoteModal';
import RecurringEventModal from './RecurringEventModal';
import AdvancedFilters, { type FilterOptions } from './AdvancedFilters';

interface EventManagementProps {
  className?: string;
}

const EventManagement: React.FC<EventManagementProps> = ({ className = '' }) => {
  const [activeSubTab, setActiveSubTab] = useState<'events' | 'quotes'>('events');
  
  // Events state
  const [events, setEvents] = useState<CoffeeEvent[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<CoffeeEvent | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [isEventsLoading, setIsEventsLoading] = useState(true);
  const [showManualForm, setShowManualForm] = useState(false);
  const [showRecurringForm, setShowRecurringForm] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [advancedFilters, setAdvancedFilters] = useState<FilterOptions>({
    searchTerm: '',
    dateRange: { start: null, end: null },
    eventTypes: [],
    status: [],
    locations: [],
    customerTypes: [],
    sortBy: 'date',
    sortOrder: 'desc'
  });

  // Quotes state
  const [quotes, setQuotes] = useState<QuoteRequest[]>([]);
  const [selectedQuote, setSelectedQuote] = useState<QuoteRequest | null>(null);
  const [filter, setFilter] = useState<'all' | QuoteRequest['status']>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isQuotesLoading, setIsQuotesLoading] = useState(true);

  // Load events
  useEffect(() => {
    const loadEvents = () => {
      try {
        const storedEvents = eventsStorage.load();
        setEvents(storedEvents);
      } catch (error) {
        console.error('Failed to load events:', error);
      } finally {
        setIsEventsLoading(false);
      }
    };

    loadEvents();
  }, []);

  // Load quotes
  useEffect(() => {
    const loadQuotes = () => {
      try {
        const allQuotes = quoteStorage.load();
        setQuotes(allQuotes);
      } catch (error) {
        console.error('Failed to load quotes:', error);
      } finally {
        setIsQuotesLoading(false);
      }
    };

    loadQuotes();
  }, []);

  // Events CRUD handlers
  const handleEventSave = useCallback(async (data: Partial<CoffeeEvent>) => {
    try {
      let updatedEvents: CoffeeEvent[];
      
      if (data.id) {
        // Update existing event
        updatedEvents = events.map(event => 
          event.id === data.id ? { ...event, ...data } as CoffeeEvent : event
        );
      } else {
        // Create new event
        const newEvent: CoffeeEvent = {
          id: Date.now().toString(),
          title: data.title || 'New Event',
          start: data.start || new Date().toISOString(),
          end: data.end || new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
          description: data.description || '',
          ...data
        };
        updatedEvents = [...events, newEvent];
      }
      
      setEvents(updatedEvents);
      eventsStorage.save(updatedEvents);
      setSelectedEvent(null);
    } catch (error) {
      console.error('Failed to save event:', error);
    }
  }, [events]);

  const handleEventDelete = useCallback(async (eventId: string) => {
    try {
      const updatedEvents = events.filter(event => event.id !== eventId);
      setEvents(updatedEvents);
      eventsStorage.save(updatedEvents);
      setSelectedEvent(null);
    } catch (error) {
      console.error('Failed to delete event:', error);
    }
  }, [events]);

  const handleManualEventSave = useCallback(async (event: CoffeeEvent) => {
    try {
      const updatedEvents = [...events, event];
      setEvents(updatedEvents);
      eventsStorage.save(updatedEvents);
      setShowManualForm(false);
    } catch (error) {
      console.error('Failed to save manual event:', error);
    }
  }, [events]);

  const handleRecurringEventsSave = useCallback(async (newEvents: CoffeeEvent[]) => {
    try {
      const updatedEvents = [...events, ...newEvents];
      setEvents(updatedEvents);
      eventsStorage.save(updatedEvents);
      setShowRecurringForm(false);
    } catch (error) {
      console.error('Failed to save recurring events:', error);
    }
  }, [events]);

  // Quotes CRUD handlers
  const handleQuoteSave = useCallback(async (data: Partial<QuoteRequest>) => {
    try {
      let updatedQuotes: QuoteRequest[];
      
      if (data.id) {
        // Update existing quote
        updatedQuotes = quotes.map(quote => 
          quote.id === data.id ? { ...quote, ...data } as QuoteRequest : quote
        );
      } else {
        // Create new quote
        const newQuote: QuoteRequest = {
          id: Date.now().toString(),
          customerName: data.customerName || '',
          email: data.email || '',
          phone: data.phone || '',
          eventType: data.eventType || '',
          eventDate: data.eventDate || '',
          guestCount: data.guestCount || 0,
          location: data.location || '',
          message: data.message || '',
          status: data.status || 'pending',
          createdAt: new Date().toISOString(),
          ...data
        };
        updatedQuotes = [...quotes, newQuote];
      }
      
      setQuotes(updatedQuotes);
      quoteStorage.save(updatedQuotes);
      setSelectedQuote(null);
    } catch (error) {
      console.error('Failed to save quote:', error);
    }
  }, [quotes]);

  const handleQuoteDelete = useCallback(async (quoteId: string) => {
    try {
      const updatedQuotes = quotes.filter(quote => quote.id !== quoteId);
      setQuotes(updatedQuotes);
      quoteStorage.save(updatedQuotes);
      setSelectedQuote(null);
    } catch (error) {
      console.error('Failed to delete quote:', error);
    }
  }, [quotes]);

  // Export/Import handlers
  const handleExportEvents = useCallback(async () => {
    try {
      await exportEventsData();
    } catch (error) {
      console.error('Failed to export events:', error);
    }
  }, []);

  const handleImportEvents = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const file = event.target.files?.[0];
      if (file) {
        await importEventsData(file);
        // Reload events
        const storedEvents = eventsStorage.load();
        setEvents(storedEvents);
      }
    } catch (error) {
      console.error('Failed to import events:', error);
    }
  }, []);

  const handleExportQuotes = useCallback(async () => {
    try {
      await exportQuotesData();
    } catch (error) {
      console.error('Failed to export quotes:', error);
    }
  }, []);

  const handleImportQuotes = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const file = event.target.files?.[0];
      if (file) {
        await importQuotesData(file);
        // Reload quotes
        const storedQuotes = quoteStorage.load();
        setQuotes(storedQuotes);
      }
    } catch (error) {
      console.error('Failed to import quotes:', error);
    }
  }, []);

  // Calendar events for FullCalendar
  const calendarEvents = useMemo(() => {
    return events.map(event => ({
      id: event.id,
      title: event.title,
      start: event.start,
      end: event.end,
      description: event.description,
      backgroundColor: '#f59e0b',
      borderColor: '#f59e0b',
      textColor: '#ffffff'
    }));
  }, [events]);

  // Filtered events with advanced filters
  const filteredEvents = useMemo(() => {
    let filtered = events;
    
    // Search term filter
    if (advancedFilters.searchTerm) {
      const searchLower = advancedFilters.searchTerm.toLowerCase();
      filtered = filtered.filter(event => 
        event.title.toLowerCase().includes(searchLower) ||
        event.description?.toLowerCase().includes(searchLower) ||
        event.location?.toLowerCase().includes(searchLower)
      );
    }
    
    // Date range filter
    if (advancedFilters.dateRange.start) {
      filtered = filtered.filter(event => 
        new Date(event.start) >= advancedFilters.dateRange.start!
      );
    }
    if (advancedFilters.dateRange.end) {
      filtered = filtered.filter(event => 
        new Date(event.start) <= advancedFilters.dateRange.end!
      );
    }
    
    // Event types filter
    if (advancedFilters.eventTypes.length > 0) {
      filtered = filtered.filter(event => 
        advancedFilters.eventTypes.some(type => 
          event.title.toLowerCase().includes(type.toLowerCase()) ||
          event.description?.toLowerCase().includes(type.toLowerCase())
        )
      );
    }
    
    // Locations filter
    if (advancedFilters.locations.length > 0) {
      filtered = filtered.filter(event => 
        event.location && advancedFilters.locations.includes(event.location)
      );
    }
    
    // Sort events
    filtered.sort((a, b) => {
      let comparison = 0;
      
      switch (advancedFilters.sortBy) {
        case 'date':
          comparison = new Date(a.start).getTime() - new Date(b.start).getTime();
          break;
        case 'title':
          comparison = a.title.localeCompare(b.title);
          break;
        case 'customer':
          // For events, we'll use description as a proxy for customer info
          comparison = (a.description || '').localeCompare(b.description || '');
          break;
        case 'status':
          // Events don't have status, so we'll use a default
          comparison = 0;
          break;
      }
      
      return advancedFilters.sortOrder === 'asc' ? comparison : -comparison;
    });
    
    return filtered;
  }, [events, advancedFilters]);

  // Filtered quotes
  const filteredQuotes = useMemo(() => {
    let filtered = quotes;
    
    if (filter !== 'all') {
      filtered = filtered.filter(quote => quote.status === filter);
    }
    
    if (searchTerm) {
      filtered = filtered.filter(quote => 
        quote.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        quote.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        quote.eventType.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    return filtered;
  }, [quotes, filter, searchTerm]);

  // Statistics
  const stats = useMemo(() => {
    const totalEvents = events.length;
    const upcomingEvents = events.filter(event => new Date(event.start) > new Date()).length;
    
    const totalQuotes = quotes.length;
    const pendingQuotes = quotes.filter(quote => quote.status === 'pending').length;
    const approvedQuotes = quotes.filter(quote => quote.status === 'approved').length;
    
    return {
      totalEvents,
      upcomingEvents,
      totalQuotes,
      pendingQuotes,
      approvedQuotes
    };
  }, [events, quotes]);

  if (isEventsLoading || isQuotesLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-card-foreground">Event Management</h2>
          <p className="text-muted-foreground">Manage events, bookings, and customer quotes</p>
        </div>
      </div>

      {/* Sub-tab Navigation */}
      <div className="border-b border-border">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveSubTab('events')}
            className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
              activeSubTab === 'events'
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
            }`}
          >
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Events & Bookings
            </div>
          </button>
          <button
            onClick={() => setActiveSubTab('quotes')}
            className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
              activeSubTab === 'quotes'
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
            }`}
          >
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Customer Quotes
            </div>
          </button>
        </nav>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-card p-4 rounded-lg shadow-md">
          <div className="flex items-center">
            <Calendar className="h-8 w-8 text-primary" />
            <div className="ml-3">
              <p className="text-sm font-medium text-muted-foreground">Total Events</p>
              <p className="text-2xl font-bold text-card-foreground">{stats.totalEvents}</p>
            </div>
          </div>
        </div>
        <div className="bg-card p-4 rounded-lg shadow-md">
          <div className="flex items-center">
            <Clock className="h-8 w-8 text-blue-500" />
            <div className="ml-3">
              <p className="text-sm font-medium text-muted-foreground">Upcoming</p>
              <p className="text-2xl font-bold text-card-foreground">{stats.upcomingEvents}</p>
            </div>
          </div>
        </div>
        <div className="bg-card p-4 rounded-lg shadow-md">
          <div className="flex items-center">
            <MessageSquare className="h-8 w-8 text-green-500" />
            <div className="ml-3">
              <p className="text-sm font-medium text-muted-foreground">Total Quotes</p>
              <p className="text-2xl font-bold text-card-foreground">{stats.totalQuotes}</p>
            </div>
          </div>
        </div>
        <div className="bg-card p-4 rounded-lg shadow-md">
          <div className="flex items-center">
            <AlertCircle className="h-8 w-8 text-orange-500" />
            <div className="ml-3">
              <p className="text-sm font-medium text-muted-foreground">Pending</p>
              <p className="text-2xl font-bold text-card-foreground">{stats.pendingQuotes}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Events Tab Content */}
      {activeSubTab === 'events' && (
        <div className="space-y-6">
          {/* Advanced Filters */}
          {showAdvancedFilters && (
            <AdvancedFilters
              onFiltersChange={setAdvancedFilters}
              onClose={() => setShowAdvancedFilters(false)}
            />
          )}

          {/* Events Calendar */}
          <div className="bg-card rounded-lg shadow-md overflow-hidden">
            <div className="p-4 border-b border-border">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-card-foreground">Event Calendar</h3>
                <div className="flex space-x-2">
                  <button
                    onClick={handleExportEvents}
                    className="inline-flex items-center px-4 py-2 bg-background text-sm font-medium rounded-md text-foreground shadow-sm hover:bg-muted focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Export
                  </button>
                  <label className="inline-flex items-center px-4 py-2 bg-background text-sm font-medium rounded-md text-foreground shadow-sm hover:bg-muted focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 cursor-pointer">
                    <Upload className="h-4 w-4 mr-2" />
                    Import
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleImportEvents}
                      className="hidden"
                    />
                  </label>
                  <button
                    onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                    className="group inline-flex items-center justify-center px-4 py-2.5 rounded-lg text-sm font-semibold text-foreground bg-background border border-muted-foreground/30 hover:bg-muted active:bg-muted/95 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-all duration-200 shadow-sm"
                  >
                    <Filter className="h-5 w-5 mr-2 text-foreground transition-transform duration-300 ease-in-out group-hover:scale-110 group-hover:translate-y-[-1px]" />
                    <span>Filters</span>
                  </button>
                  <button
                    onClick={() => setShowRecurringForm(true)}
                    className="group inline-flex items-center justify-center px-4 py-2.5 rounded-lg text-sm font-semibold text-foreground bg-background border border-muted-foreground/30 hover:bg-muted active:bg-muted/95 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-all duration-200 shadow-sm"
                  >
                    <Repeat className="h-5 w-5 mr-2 text-foreground transition-transform duration-300 ease-in-out group-hover:scale-110 group-hover:translate-y-[-1px]" />
                    <span>Recurring</span>
                  </button>
                  <button
                    onClick={() => setShowManualForm(true)}
                    className="group inline-flex items-center justify-center px-5 py-2.5 rounded-lg text-sm font-semibold text-primary-foreground bg-primary hover:bg-primary/90 active:bg-primary/95 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-all duration-200 shadow-md"
                  >
                    <Plus className="h-5 w-5 mr-2 text-primary-foreground transition-transform duration-300 ease-in-out group-hover:scale-110 group-hover:translate-y-[-1px] group-hover:text-amber-300" />
                    <span>Add Event</span>
                  </button>
                </div>
              </div>
            </div>
            <div className="p-4">
              {/* Custom Calendar Styles */}
              <style>{`
                .fc {
                  font-size: 0.875rem;
                }
                .fc-toolbar {
                  padding: 0.75rem 1rem;
                  margin-bottom: 0;
                  border-bottom: 1px solid hsl(var(--border));
                  background-color: hsl(var(--card));
                }
                .fc-toolbar-title {
                  font-size: 1.125rem;
                  font-weight: 600;
                  color: hsl(var(--card-foreground));
                }
                .fc-button {
                  padding: 0.375rem 0.75rem;
                  font-size: 0.875rem;
                  border-radius: 0.375rem;
                  border: 1px solid hsl(var(--border));
                  background-color: hsl(var(--card));
                  color: hsl(var(--card-foreground));
                  font-weight: 500;
                }
                .fc-button:hover {
                  background-color: hsl(var(--muted));
                  border-color: hsl(var(--border));
                }
                .fc-button:focus {
                  outline: none;
                  box-shadow: 0 0 0 2px hsl(var(--ring));
                }
                .fc-button-primary:not(:disabled):active,
                .fc-button-primary:not(:disabled).fc-button-active,
                .fc-timeGridWeek-button.fc-button-active,
                .fc-dayGridMonth-button.fc-button-active,
                .fc-timeGridDay-button.fc-button-active {
                  background-color: hsl(24 95% 57% / 0.1) !important;
                  border-color: hsl(24 95% 57% / 0.2) !important;
                  color: hsl(24 95% 57%) !important;
                }
                .dark .fc-button-primary:not(:disabled):active,
                .dark .fc-button-primary:not(:disabled).fc-button-active,
                .dark .fc-timeGridWeek-button.fc-button-active,
                .dark .fc-dayGridMonth-button.fc-button-active,
                .dark .fc-timeGridDay-button.fc-button-active {
                  background-color: hsl(24 95% 57% / 0.2) !important;
                  border-color: hsl(24 95% 57% / 0.3) !important;
                  color: hsl(24 95% 57%) !important;
                }
                .fc-daygrid-day {
                  border-color: hsl(var(--border));
                }
                .fc-timegrid-slot {
                  border-color: hsl(var(--border) / 0.5);
                  min-height: 45px;
                }
                .fc-timegrid-slot-label {
                  font-size: 0.75rem;
                  color: hsl(var(--muted-foreground));
                  font-weight: 500;
                  padding: 0.75rem 0.25rem;
                  line-height: 1.3;
                  min-height: 45px;
                  display: flex;
                  align-items: center;
                }
                .fc-timegrid-slot-minor {
                  border-color: hsl(var(--border) / 0.3);
                  min-height: 22px;
                }
                .fc-timegrid-slot-lane {
                  min-height: 45px;
                }
                .fc-timegrid-slot-label-cushion {
                  padding: 0.5rem 0.25rem;
                  min-height: 45px;
                  display: flex;
                  align-items: center;
                }
                .fc-timegrid-slot-table {
                  min-height: 45px;
                }
                .fc-timegrid-slot-table tr {
                  min-height: 45px;
                }
                .fc-timegrid-slot-table td {
                  min-height: 45px;
                  vertical-align: middle;
                }
                .fc-col-header-cell {
                  background-color: hsl(var(--card));
                  border-color: hsl(var(--border));
                  font-weight: 600;
                  color: hsl(var(--card-foreground));
                  font-size: 0.875rem;
                  padding: 0.5rem 0.25rem;
                }
                .fc-timegrid-body {
                  min-height: 700px;
                }
                .fc-timegrid-slots {
                  min-height: 700px;
                }
                .fc-timegrid-table {
                  min-height: 700px;
                }
                .fc-timegrid-slot-table {
                  min-height: 700px;
                }
                .fc-timegrid-divider {
                  border-color: hsl(var(--border));
                }
                .fc-timegrid-event {
                  margin: 1px 2px;
                }
                .fc-timegrid-event-harness {
                  margin: 1px 2px;
                }
                .fc-scrollgrid {
                  border: 1px solid hsl(var(--border));
                  background-color: hsl(var(--card));
                  box-shadow: 0 1px 3px 0 hsl(var(--border) / 0.1), 0 1px 2px 0 hsl(var(--border) / 0.06);
                }
                .fc-scrollgrid-sync-table {
                  border: none;
                }
                .fc-daygrid-day-number {
                  color: hsl(var(--card-foreground));
                  font-weight: 500;
                  padding: 0.5rem;
                }
                .fc-daygrid-day:hover .fc-daygrid-day-number {
                  background-color: hsl(var(--muted));
                  border-radius: 0.375rem;
                }
                .fc-daygrid-day.fc-day-today {
                  background-color: hsl(var(--muted) / 0.3);
                }
                .fc-daygrid-day.fc-day-today .fc-daygrid-day-number {
                  background-color: hsl(24 95% 57% / 0.1);
                  color: hsl(24 95% 57%);
                  border-radius: 0.375rem;
                  font-weight: 600;
                }
                .fc-event {
                  border-radius: 0.25rem;
                  border: none;
                  font-size: 0.75rem;
                  font-weight: 500;
                  padding: 0.125rem 0.25rem;
                }
                .fc-event:hover {
                  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
                }
                .fc-popover {
                  background-color: hsl(var(--card));
                  border: 1px solid hsl(var(--border));
                  border-radius: 0.5rem;
                  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
                }
                .fc-popover-header {
                  background-color: hsl(var(--muted));
                  border-bottom: 1px solid hsl(var(--border));
                  padding: 0.75rem 1rem;
                }
                .fc-popover-title {
                  color: hsl(var(--card-foreground));
                  font-weight: 600;
                }
                .fc-popover-body {
                  padding: 0.75rem 1rem;
                }
                .fc-more-link {
                  color: hsl(var(--primary));
                  font-weight: 500;
                }
                .fc-more-link:hover {
                  color: hsl(var(--primary) / 0.8);
                }
              `}</style>
              <FullCalendar
                plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                initialView="dayGridMonth"
                headerToolbar={{
                  left: 'prev,next today',
                  center: 'title',
                  right: 'dayGridMonth,timeGridWeek,timeGridDay'
                }}
                events={filteredEvents.map(event => ({
                  id: event.id,
                  title: event.title,
                  start: event.start,
                  end: event.end,
                  description: event.description,
                  backgroundColor: '#f59e0b',
                  borderColor: '#f59e0b',
                  textColor: '#ffffff'
                }))}
                selectable={true}
                selectMirror={true}
                dayMaxEvents={true}
                weekends={true}
                select={(arg) => {
                  setSelectedDate(arg.start);
                  setSelectedEvent({
                    id: '',
                    title: '',
                    start: arg.start.toISOString(),
                    end: arg.end.toISOString(),
                    description: ''
                  } as CoffeeEvent);
                }}
                eventClick={(arg) => {
                  const event = events.find(e => e.id === arg.event.id);
                  if (event) {
                    setSelectedEvent(event);
                  }
                }}
                height={700}
                slotMinTime="06:00:00"
                slotMaxTime="22:00:00"
                allDaySlot={false}
                slotLabelInterval="01:00:00"
                slotDuration="01:00:00"
                eventDisplay="block"
                eventTextColor="#ffffff"
                eventBackgroundColor="#f59e0b"
                eventBorderColor="#f59e0b"
                buttonText={{
                  today: 'Today',
                  month: 'Month',
                  week: 'Week',
                  day: 'Day'
                }}
                dayHeaderFormat={{
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric'
                }}
                nowIndicator={true}
                eventTimeFormat={{
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: true
                }}
                slotLabelFormat={{
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: true
                }}
                titleFormat={{
                  year: 'numeric',
                  month: 'long'
                }}
                dayHeaderContent={(arg) => {
                  return arg.text;
                }}
                eventContent={(arg) => {
                  return (
                    <div className="fc-event-main-frame">
                      <div className="fc-event-title-container">
                        <div className="fc-event-title fc-sticky">
                          {arg.event.title}
                        </div>
                      </div>
                    </div>
                  );
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Quotes Tab Content */}
      {activeSubTab === 'quotes' && (
        <div className="space-y-6">
          {/* Quotes Management */}
          <div className="bg-card rounded-lg shadow-md overflow-hidden">
            <div className="p-4 border-b border-border">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-card-foreground">Customer Quotes</h3>
                <div className="flex space-x-2">
                  <button
                    onClick={handleExportQuotes}
                    className="inline-flex items-center px-4 py-2 bg-background text-sm font-medium rounded-md text-foreground shadow-sm hover:bg-muted focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Export
                  </button>
                  <label className="inline-flex items-center px-4 py-2 bg-background text-sm font-medium rounded-md text-foreground shadow-sm hover:bg-muted focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 cursor-pointer">
                    <Upload className="h-4 w-4 mr-2" />
                    Import
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleImportQuotes}
                      className="hidden"
                    />
                  </label>
                  <button
                    onClick={() => setSelectedQuote({
                      id: '',
                      customerName: '',
                      email: '',
                      phone: '',
                      eventType: '',
                      eventDate: '',
                      guestCount: 0,
                      location: '',
                      description: '',
                      status: 'pending',
                      createdAt: new Date().toISOString(),
                      updatedAt: new Date().toISOString()
                    })}
                    className="group inline-flex items-center justify-center px-5 py-2.5 rounded-lg text-sm font-semibold text-primary-foreground bg-primary hover:bg-primary/90 active:bg-primary/95 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-all duration-200 shadow-md"
                  >
                    <Plus className="h-5 w-5 mr-2 text-primary-foreground transition-transform duration-300 ease-in-out group-hover:scale-110 group-hover:translate-y-[-1px] group-hover:text-amber-300" />
                    <span>Add Quote</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Search and Filter */}
            <div className="p-4 border-b border-border">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                    <input
                      type="text"
                      placeholder="Search quotes..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-3 py-2 bg-background text-foreground rounded-md shadow-sm focus:ring-2 focus:ring-ring sm:text-sm border-0"
                    />
                  </div>
                </div>
                <div className="sm:w-48">
                  <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value as 'all' | QuoteRequest['status'])}
                    className="w-full px-3 py-2 bg-background text-foreground rounded-md shadow-sm focus:ring-2 focus:ring-ring sm:text-sm border-0"
                  >
                    <option value="all">All Status</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Quotes List */}
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-border">
                <thead className="bg-muted">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Customer
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Event Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-card divide-y divide-border">
                  {filteredQuotes.map((quote) => (
                    <tr key={quote.id} className="hover:bg-muted">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-card-foreground">
                          {quote.customerName}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {quote.email}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-card-foreground">
                          {quote.eventType}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {quote.guestCount} guests
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-card-foreground">
                        {new Date(quote.eventDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            quote.status === 'approved'
                              ? 'bg-green-100 text-green-800'
                              : quote.status === 'rejected'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}
                        >
                          {quote.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => setSelectedQuote(quote)}
                            className="text-primary hover:text-primary/80"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setSelectedQuote(quote)}
                            className="text-muted-foreground hover:text-foreground"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleQuoteDelete(quote.id)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredQuotes.length === 0 && (
              <div className="text-center py-12">
                <MessageSquare className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-2 text-sm font-medium text-card-foreground">No quotes found</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {searchTerm || filter !== 'all' 
                    ? 'Try adjusting your search or filter criteria.'
                    : 'Get started by creating a new quote request.'
                  }
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Event Modal */}
      {selectedEvent && (
        <EventModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onSave={handleEventSave}
          onDelete={handleEventDelete}
        />
      )}

      {/* Manual Event Form */}
      {showManualForm && (
        <ManualEventForm
          onClose={() => setShowManualForm(false)}
          onSave={handleManualEventSave}
        />
      )}

      {/* Recurring Event Form */}
      {showRecurringForm && (
        <RecurringEventModal
          onClose={() => setShowRecurringForm(false)}
          onSave={handleRecurringEventsSave}
          baseEvent={selectedEvent || undefined}
        />
      )}

      {/* Quote Modal */}
      {selectedQuote && (
        <QuoteModal
          quote={selectedQuote}
          onClose={() => setSelectedQuote(null)}
          onSave={handleQuoteSave}
          onDelete={handleQuoteDelete}
        />
      )}
    </div>
  );
};

export default EventManagement;
