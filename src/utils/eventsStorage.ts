// Events Storage Utility for persistent event data storage
import type { CoffeeEvent } from '../components/calendar/types';

const STORAGE_KEY = 'coffee_shop_events';

// Helper function to safely parse JSON
const safeJsonParse = <T>(jsonString: string, fallback: T): T => {
  try {
    return JSON.parse(jsonString);
  } catch (error) {
    console.warn('Failed to parse JSON, using fallback:', error);
    return fallback;
  }
};

// Helper function to safely stringify JSON
const safeJsonStringify = (data: any): string => {
  try {
    return JSON.stringify(data, null, 2);
  } catch (error) {
    console.error('Failed to stringify data:', error);
    return '[]';
  }
};

// Events storage functions
export const eventsStorage = {
  // Load events from localStorage
  load: (): CoffeeEvent[] => {
    if (typeof window === 'undefined') return [];
    
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return safeJsonParse(stored, []);
    }
    
    // If no stored data, return default events
    return [
      {
        id: '1',
        title: 'Coffee Tasting Workshop',
        start: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 1 week from now
        end: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000).toISOString(), // 2 hours later
        description: 'Join us for a guided coffee tasting experience featuring our latest single-origin beans.',
        backgroundColor: 'hsl(24 95% 57%)',
        isPrivate: false,
      },
      {
        id: '2',
        title: 'Live Music Friday',
        start: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(), // 2 weeks from now
        end: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000 + 3 * 60 * 60 * 1000).toISOString(), // 3 hours later
        description: 'Local acoustic performance every Friday evening. Free admission.',
        backgroundColor: 'hsl(24 95% 57%)',
        isPrivate: false,
      },
      {
        id: '3',
        title: 'Private Event - Reserved',
        start: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString(), // 3 weeks from now
        end: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000 + 4 * 60 * 60 * 1000).toISOString(), // 4 hours later
        description: 'This space is reserved for a private event.',
        backgroundColor: 'hsl(221, 83%, 53%)',
        isPrivate: true,
      },
    ];
  },

  // Save events to localStorage
  save: (events: CoffeeEvent[]): void => {
    if (typeof window === 'undefined') return;
    
    localStorage.setItem(STORAGE_KEY, safeJsonStringify(events));
  },

  // Add a new event
  add: (event: Omit<CoffeeEvent, 'id'>): CoffeeEvent => {
    const events = eventsStorage.load();
    const newEvent: CoffeeEvent = {
      ...event,
      id: `event-${Date.now()}`,
    };
    events.push(newEvent);
    eventsStorage.save(events);
    return newEvent;
  },

  // Update an existing event
  update: (id: string, updates: Partial<CoffeeEvent>): CoffeeEvent => {
    const events = eventsStorage.load();
    const index = events.findIndex(event => event.id === id);
    if (index === -1) throw new Error('Event not found');
    
    const updatedEvent = { ...events[index], ...updates };
    events[index] = updatedEvent;
    eventsStorage.save(events);
    return updatedEvent;
  },

  // Delete an event
  delete: (id: string): void => {
    const events = eventsStorage.load();
    const filteredEvents = events.filter(event => event.id !== id);
    eventsStorage.save(filteredEvents);
  },

  // Find event by ID
  findById: (id: string): CoffeeEvent | undefined => {
    const events = eventsStorage.load();
    return events.find(event => event.id === id);
  }
};

// Export data for download (useful for backup)
export const exportEventsData = () => {
  const events = eventsStorage.load();
  
  const data = {
    events,
    exportedAt: new Date().toISOString(),
    version: '1.0.0'
  };
  
  const blob = new Blob([safeJsonStringify(data)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `coffee-shop-events-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

// Import data from JSON file
export const importEventsData = (file: File): Promise<void> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = safeJsonParse(e.target?.result as string, null) as any;
        if (!data || typeof data !== 'object') {
          throw new Error('Invalid data format');
        }
        
        if (data.events && Array.isArray(data.events)) {
          eventsStorage.save(data.events);
        }
        
        resolve();
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
};
