import React, { useState, useEffect, useMemo, useCallback } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
// Removed problematic EventInput import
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
  Coffee
} from 'lucide-react';
import { eventsStorage, exportEventsData, importEventsData, type CoffeeEvent } from '../utils/eventsStorage';
import EventModal from './calendar/EventModal';
import EventPopover from './calendar/EventPopover';

interface EventsManagerProps {
  className?: string;
}

const EventsManager: React.FC<EventsManagerProps> = ({ className = '' }) => {
  const [events, setEvents] = useState<CoffeeEvent[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<CoffeeEvent | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load events on component mount
  useEffect(() => {
    const loadEvents = () => {
      try {
        const storedEvents = eventsStorage.load();
        setEvents(storedEvents);
      } catch (error) {
        console.error('Failed to load events:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadEvents();
  }, []);

  // CRUD handlers
  const handleSave = useCallback(async (data: Partial<CoffeeEvent>) => {
    try {
      if (data.id) {
        const updatedEvent = eventsStorage.update(data.id, data);
        setEvents(prev => prev.map(event => event.id === data.id ? updatedEvent : event));
      } else {
        const newEvent = eventsStorage.add(data as Omit<CoffeeEvent, 'id'>);
        setEvents(prev => [...prev, newEvent]);
      }
      setSelectedEvent(null);
      setSelectedDate(null);
    } catch (error) {
      console.error('Failed to save event:', error);
    }
  }, []);

  const handleDelete = useCallback(async (id: string) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      try {
        eventsStorage.delete(id);
        setEvents(prev => prev.filter(event => event.id !== id));
        setSelectedEvent(null);
      } catch (error) {
        console.error('Failed to delete event:', error);
      }
    }
  }, []);

  // Calendar event handlers
  const handleEventClick = useCallback((clickInfo: any) => {
    const event = events.find(e => e.id === clickInfo.event.id);
    if (event) {
      setSelectedEvent(event);
    }
  }, [events]);

  const handleDateSelect = useCallback((selectInfo: any) => {
    setSelectedDate(selectInfo.start);
    setSelectedEvent(null);
  }, []);

  const handleEventChange = useCallback(async (changeInfo: any) => {
    const { event } = changeInfo;
    try {
      const updatedEvent = eventsStorage.update(event.id, { 
        start: event.startStr, 
        end: event.endStr || event.startStr 
      });
      setEvents(prev => prev.map(e => e.id === event.id ? updatedEvent : e));
    } catch (error) {
      console.error('Failed to update event:', error);
      changeInfo.revert();
    }
  }, []);

  // Export/Import handlers
  const handleExport = () => {
    exportEventsData();
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      importEventsData(file)
        .then(() => {
          const updatedEvents = eventsStorage.load();
          setEvents(updatedEvents);
        })
        .catch(error => {
          console.error('Failed to import events:', error);
        });
    }
  };

  // Transform events for FullCalendar
  const calendarEvents = useMemo(() => events.map(e => ({
    id: e.id,
    title: e.title,
    start: e.start,
    end: e.end,
    extendedProps: { description: e.description, isPrivate: e.isPrivate },
    backgroundColor: e.isPrivate ? 'hsl(221, 83%, 53%)' : 'hsl(24 95% 57%)',
    borderColor: e.isPrivate ? 'hsl(221, 83%, 53%)' : 'hsl(24 95% 57%)',
    textColor: '#ffffff',
    startEditable: true,
    durationEditable: true,
  })), [events]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Events Management</h2>
          <p className="text-muted-foreground">Manage your coffee shop events and bookings</p>
        </div>
        
        {/* Action Buttons */}
        <div className="flex gap-2">
          <button
            onClick={() => setSelectedDate(new Date())}
            className="group inline-flex items-center justify-center px-5 py-2.5 rounded-lg text-sm font-semibold text-primary-foreground bg-primary hover:bg-primary/90 active:bg-primary/95 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-all duration-200 shadow-md"
          >
            <Plus className="h-5 w-5 mr-2 text-primary-foreground transition-transform duration-300 ease-in-out group-hover:scale-110 group-hover:translate-y-[-1px] group-hover:text-amber-300" />
            <span>Add Event</span>
          </button>
          
          <button
            onClick={handleExport}
            className="group inline-flex items-center justify-center px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 shadow-md"
          >
            <Download className="h-5 w-5 mr-2 text-white transition-transform duration-300 ease-in-out group-hover:scale-110 group-hover:translate-y-[-1px] group-hover:text-blue-100" />
            <span>Export</span>
          </button>
          
          <label className="group inline-flex items-center justify-center px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-green-600 hover:bg-green-700 active:bg-green-800 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-all duration-200 shadow-md cursor-pointer">
            <Upload className="h-5 w-5 mr-2 text-white transition-transform duration-300 ease-in-out group-hover:scale-110 group-hover:translate-y-[-1px] group-hover:text-green-100" />
            <span>Import</span>
            <input
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Events Calendar */}
      <div className="bg-card p-2 sm:p-6 rounded-xl shadow-md">
        {/* Custom Calendar Styles */}
        <style>{`
          .fc {
            font-size: 0.875rem;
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
            border-color: hsl(var(--border) / 0.2);
            min-height: 22px;
          }
          .fc-col-header-cell {
            background-color: hsl(var(--card));
            border-color: hsl(var(--border));
            font-weight: 600;
            color: hsl(var(--card-foreground));
            font-size: 0.875rem;
            padding: 0.5rem 0.25rem;
          }
          .fc-event {
            border-radius: 0.25rem;
            border: none;
            font-size: 0.75rem;
            padding: 0.125rem 0.25rem;
            margin: 0.125rem;
            background-color: hsl(24 95% 57%);
            border-color: hsl(24 95% 57%);
            color: #ffffff;
          }
          .fc-event:hover {
            opacity: 0.9;
          }
          .fc-timegrid-event {
            border-radius: 0.25rem;
            background-color: hsl(24 95% 57%);
            border-color: hsl(24 95% 57%);
            color: #ffffff;
          }
          .fc-scrollgrid {
            border: 1px solid hsl(var(--border));
            background-color: hsl(var(--card));
            box-shadow: 0 3px 6px 0 hsl(var(--border) / 0.15), 0 3px 3px 0 hsl(var(--border) / 0.1);
            overflow: visible !important;
          }
          .fc-timegrid-divider {
            border-color: hsl(var(--border));
          }
          .fc-timegrid-axis {
            border-color: hsl(var(--border));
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
          /* Fix popup positioning and z-index */
          .fc-popover {
            z-index: 9999 !important;
            position: fixed !important;
          }
          .fc-popover-content {
            z-index: 9999 !important;
            position: relative !important;
          }
          .fc-more-popover {
            z-index: 9999 !important;
            position: fixed !important;
          }
          .fc-event-popover {
            z-index: 9999 !important;
            position: fixed !important;
          }
          /* Ensure calendar container allows overflow */
          .fc-view-harness {
            overflow: visible !important;
          }
        `}</style>
        
        {events.length > 0 ? (
          <FullCalendar
            plugins={[dayGridPlugin, interactionPlugin, timeGridPlugin]}
            initialView="dayGridMonth"
            headerToolbar={{
              left: 'prev,next today',
              center: 'title',
              right: 'dayGridMonth,timeGridWeek,timeGridDay'
            }}
            buttonHints={{
              prev: 'Previous month',
              next: 'Next month',
              today: 'Today',
              dayGridMonth: 'Month view',
              timeGridWeek: 'Week view',
              timeGridDay: 'Day view',
            }}
            eventClassNames="cursor-pointer p-1 rounded-md text-sm shadow-md transition-shadow hover:shadow-lg"
            selectable={true}
            editable={true}
            eventClick={handleEventClick}
            dateSelect={handleDateSelect}
            eventChange={handleEventChange}
            eventContent={(arg: { event: { id: string; title: string }; timeText: string }) => {
              const event = events.find(e => e.id === arg.event.id);
              if (!event) return null;
              return (
                <EventPopover event={event}>
                  <div className="fc-event-main-frame">
                    <div className="fc-event-time">{arg.timeText}</div>
                    <div className="fc-event-title-container">
                      <div className="fc-event-title fc-sticky">{arg.event.title}</div>
                    </div>
                  </div>
                </EventPopover>
              );
            }}
            events={calendarEvents}
            height="auto"
            dayMaxEvents={true}
            nowIndicator={true}
            displayEventTime={true}
          />
        ) : (
          <div className="text-center p-12">
            <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No events scheduled yet</h3>
            <p className="text-muted-foreground mb-4">Create your first event to get started</p>
            <button
              onClick={() => setSelectedDate(new Date())}
              className="group inline-flex items-center justify-center px-4 py-2 rounded-lg text-sm font-semibold text-primary-foreground bg-primary hover:bg-primary/90 active:bg-primary/95 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-all duration-200 shadow-md"
            >
              <Plus className="h-4 w-4 mr-2 text-primary-foreground transition-transform duration-300 ease-in-out group-hover:scale-110 group-hover:translate-y-[-1px] group-hover:text-amber-300" />
              <span>Create Event</span>
            </button>
          </div>
        )}
      </div>

      {/* Event Modal */}
      {(selectedEvent || selectedDate) && (
        <EventModal
          event={selectedEvent}
          selectedDate={selectedDate}
          onSave={handleSave}
          onDelete={selectedEvent ? () => handleDelete(selectedEvent.id) : undefined}
          onClose={() => {
            setSelectedEvent(null);
            setSelectedDate(null);
          }}
        />
      )}
    </div>
  );
};

export default EventsManager;
