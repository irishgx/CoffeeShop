// src/pages/EventsCalendar.tsx
import React, { useEffect, useReducer, useMemo, useCallback } from 'react';
import FullCalendar from '@fullcalendar/react';
// Removed problematic EventInput import
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import timeGridPlugin from '@fullcalendar/timegrid';

import { fetchEvents, addEvent, updateEvent, deleteEvent } from '../components/calendar/api';
import type { CoffeeEvent } from '../components/calendar/types';
import EventModal from '../components/calendar/EventModal';
import EventPopover from '../components/calendar/EventPopover';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { useAuth } from '../hooks/useAuth';
import { useHasRole } from '../hooks/useHasRole';
import { eventsStorage, exportEventsData, importEventsData } from '../utils/eventsStorage';
import { Plus, Download, Upload, Edit, Trash2 } from 'lucide-react';

// 1. State and Action Types
interface CalendarState {
  events: CoffeeEvent[];
  isLoading: boolean;
  error: string | null;
  selectedEventId: string | null;
  selectedDate: Date | null;
}

type CalendarAction =
  | { type: 'FETCH_START' }
  | { type: 'FETCH_SUCCESS'; payload: CoffeeEvent[] }
  | { type: 'FETCH_ERROR'; payload: string }
  | { type: 'ADD_EVENT_OPTIMISTIC'; payload: CoffeeEvent }
  | { type: 'UPDATE_EVENT_OPTIMISTIC'; payload: CoffeeEvent }
  | { type: 'DELETE_EVENT_OPTIMISTIC'; payload: string }
  | { type: 'CRUD_SUCCESS' }
  | { type: 'SELECT_EVENT'; payload: string | null }
  | { type: 'SELECT_DATE'; payload: Date | null }
  | { type: 'CLOSE_MODAL' };

// 2. Initial State
const initialState: CalendarState = {
  events: [],
  isLoading: true,
  error: null,
  selectedEventId: null,
  selectedDate: null,
};

// 3. Reducer Function
const calendarReducer = (state: CalendarState, action: CalendarAction): CalendarState => {
  switch (action.type) {
    case 'FETCH_START':
      return { ...state, isLoading: true, error: null };
    case 'FETCH_SUCCESS':
      return { ...state, isLoading: false, events: action.payload };
    case 'FETCH_ERROR':
      return { ...state, isLoading: false, error: action.payload };
    case 'ADD_EVENT_OPTIMISTIC':
      return { ...state, events: [...state.events, action.payload] };
    case 'UPDATE_EVENT_OPTIMISTIC':
      return {
        ...state,
        events: state.events.map(e => e.id === action.payload.id ? action.payload : e),
      };
    case 'DELETE_EVENT_OPTIMISTIC':
      return { ...state, events: state.events.filter(e => e.id !== action.payload) };
    case 'CRUD_SUCCESS':
        return { ...state };
    case 'SELECT_EVENT':
      return { ...state, selectedEventId: action.payload, selectedDate: null };
    case 'SELECT_DATE':
      return { ...state, selectedDate: action.payload, selectedEventId: null };
    case 'CLOSE_MODAL':
      return { ...state, selectedEventId: null, selectedDate: null };
    default:
      return state;
  }
};

// ===================================
// MAIN CALENDAR COMPONENT
// ===================================

const EventsCalendar: React.FC = () => {
  const [state, dispatch] = useReducer(calendarReducer, initialState);
  const { events, isLoading, error, selectedEventId, selectedDate } = state;
  
  // Authentication and role checking
  const { user } = useAuth();
  const hasOwnerRole = useHasRole('owner');
  const isOwner = user && hasOwnerRole;

  // Fetch initial events from JSON storage
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    dispatch({ type: 'FETCH_START' });
    try {
      const storedEvents = eventsStorage.load();
      dispatch({ type: 'FETCH_SUCCESS', payload: storedEvents });
    } catch (err) {
      dispatch({ type: 'FETCH_ERROR', payload: 'Failed to load events' });
    }
  }, []);

  // CRUD Handlers using JSON storage
  const handleSave = useCallback(async (data: Partial<CoffeeEvent>) => {
    const originalEvents = state.events;
    try {
      if (data.id) {
        const updatedEvent = eventsStorage.update(data.id, data);
        dispatch({ type: 'UPDATE_EVENT_OPTIMISTIC', payload: updatedEvent });
      } else {
        const newEvent = eventsStorage.add(data as Omit<CoffeeEvent, 'id'>);
        dispatch({ type: 'ADD_EVENT_OPTIMISTIC', payload: newEvent });
      }
      dispatch({ type: 'CRUD_SUCCESS' });
    } catch (err) {
      dispatch({ type: 'FETCH_SUCCESS', payload: originalEvents });
      dispatch({ type: 'FETCH_ERROR', payload: (err as Error).message });
    }
    dispatch({ type: 'CLOSE_MODAL' });
  }, [state.events]);

  const handleDelete = useCallback(async (id: string) => {
    const originalEvents = state.events;
    try {
      eventsStorage.delete(id);
      dispatch({ type: 'DELETE_EVENT_OPTIMISTIC', payload: id });
      dispatch({ type: 'CRUD_SUCCESS' });
    } catch (err) {
      dispatch({ type: 'FETCH_SUCCESS', payload: originalEvents });
      dispatch({ type: 'FETCH_ERROR', payload: (err as Error).message });
    }
    dispatch({ type: 'CLOSE_MODAL' });
  }, [state.events]);

  // Calendar Interaction Handlers
  const handleEventClick = useCallback((clickInfo: any) => {
    // For public calendar, just select the event for popover display
    dispatch({ type: 'SELECT_EVENT', payload: clickInfo.event.id });
  }, []);

  const handleEventChange = async (changeInfo: any) => {
    if (!isOwner) return; // Only owners can edit events
    
    const originalEvents = state.events;
    const { event } = changeInfo;
    try {
      const updatedEvent = eventsStorage.update(event.id, { 
        start: event.startStr, 
        end: event.endStr || event.startStr 
      });
      dispatch({ type: 'UPDATE_EVENT_OPTIMISTIC', payload: updatedEvent });
      dispatch({ type: 'CRUD_SUCCESS' });
    } catch (err) {
      dispatch({ type: 'FETCH_SUCCESS', payload: originalEvents });
      dispatch({ type: 'FETCH_ERROR', payload: (err as Error).message });
      changeInfo.revert(); // Revert the change on the calendar if the API call fails
    }
  };

  const handleDateSelect = useCallback((selectInfo: any) => {
    if (!isOwner) return; // Only owners can create events
    dispatch({ type: 'SELECT_DATE', payload: selectInfo.start });
  }, [isOwner]);

  // Owner management functions
  const handleExport = () => {
    exportEventsData();
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      importEventsData(file)
        .then(() => {
          const updatedEvents = eventsStorage.load();
          dispatch({ type: 'FETCH_SUCCESS', payload: updatedEvents });
        })
        .catch(err => {
          dispatch({ type: 'FETCH_ERROR', payload: 'Failed to import events' });
        });
    }
  };

  // Memoized values for performance
  const selectedEvent = useMemo(() => events.find(e => e.id === selectedEventId) || null, [events, selectedEventId]);

  const calendarEvents = useMemo(() => events.map(e => ({
    id: e.id,
    title: (!isOwner && e.isPrivate) ? 'Reserved / Private Event' : e.title,
    start: e.start,
    end: e.end,
    extendedProps: { description: e.description, isPrivate: e.isPrivate },
    backgroundColor: (!isOwner && e.isPrivate) ? 'hsl(221, 83%, 53%)' : 'hsl(24 95% 57%)', // Using primary orange color
    borderColor: (!isOwner && e.isPrivate) ? 'hsl(221, 83%, 53%)' : 'hsl(24 95% 57%)', // Using primary orange color
    textColor: '#ffffff',
    startEditable: isOwner,
    durationEditable: isOwner,
  })), [events, isOwner]);

  if (isLoading) {
    return <div className="min-h-screen flex justify-center items-center"><LoadingSpinner /></div>;
  }

  if (error) {
    return <div className="min-h-screen flex justify-center items-center text-destructive-foreground bg-destructive/20">Error: {error}</div>;
  }

  return (
    <div className="py-12 bg-background min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="text-center mb-10">
          <h1 className="text-4xl font-bold text-foreground mb-4">Events & Happenings</h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-6">
            Check out our upcoming events, from workshops to live music.
          </p>
          
          {/* Owner Controls */}
          {isOwner && (
            <div className="flex justify-center gap-4 mb-6">
              <button
                onClick={() => dispatch({ type: 'SELECT_DATE', payload: new Date() })}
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
          )}
        </header>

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
              selectable={isOwner}
              editable={isOwner}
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
              <h2 className="text-2xl font-semibold text-card-foreground">No events scheduled yet.</h2>
              <p className="text-muted-foreground mt-2">Check back soon!</p>
            </div>
          )}
        </div>
        
        {/* Event Modal for Owners */}
        {isOwner && (selectedEventId || selectedDate) && (
          <EventModal
            event={selectedEvent}
            selectedDate={selectedDate}
            onSave={handleSave}
            onDelete={selectedEvent ? () => handleDelete(selectedEvent.id) : undefined}
            onClose={() => dispatch({ type: 'CLOSE_MODAL' })}
          />
        )}
      </div>
    </div>
  );
};

export default EventsCalendar;