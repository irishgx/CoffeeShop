
// src/components/calendar/api.ts
import type { CoffeeEvent } from './types';

const initialEvents: CoffeeEvent[] = [
  { id: '1', title: 'Live Music Night 🎶', start: new Date(Date.now() + 86400000).toISOString().split('T')[0] + 'T18:00:00', end: new Date(Date.now() + 86400000).toISOString().split('T')[0] + 'T20:00:00', description: 'Featuring local artist, acoustic folk music. Reserve your table early!', isPrivate: false, backgroundColor: '#f59e0b' }, // Tomorrow
  { id: '2', title: 'Latte Art Workshop ☕', start: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0] + 'T14:00:00', end: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0] + 'T16:00:00', description: 'Learn to pour rosettas and tulips with our head barista.', isPrivate: false, backgroundColor: '#10b981' }, // 3 days later
  { id: '3', title: 'Private Booking', start: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0] + 'T10:00:00', end: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0] + 'T12:00:00', description: 'A private corporate meeting. Space closed to public.', isPrivate: true, backgroundColor: '#3b82f6' }, // 1 week later
];

let events: CoffeeEvent[] = [...initialEvents];

const simulateDelay = (ms: number) => new Promise(res => setTimeout(res, ms));

export const fetchEvents = async (): Promise<CoffeeEvent[]> => {
  await simulateDelay(500);
  return [...events];
};

export const addEvent = async (eventData: Partial<CoffeeEvent>): Promise<CoffeeEvent> => {
  await simulateDelay(300);
  const newEvent: CoffeeEvent = {
    id: String(Date.now()),
    title: eventData.title || 'New Event',
    start: eventData.start!,
    end: eventData.end || eventData.start!,
    description: eventData.description || 'Details coming soon.',
    isPrivate: eventData.isPrivate || false,
    backgroundColor: eventData.backgroundColor || '#f59e0b',
  };
  events.push(newEvent);
  return newEvent;
};

export const updateEvent = async (id: string, eventData: Partial<CoffeeEvent>): Promise<CoffeeEvent> => {
  await simulateDelay(300);
  let eventToUpdate = events.find(e => e.id === id);
  if (!eventToUpdate) throw new Error('Event not found');
  eventToUpdate = { ...eventToUpdate, ...eventData };
  events = events.map(e => e.id === id ? eventToUpdate : e);
  return eventToUpdate;
};

export const deleteEvent = async (id: string): Promise<{ id: string }> => {
  await simulateDelay(300);
  events = events.filter(e => e.id !== id);
  return { id };
};
