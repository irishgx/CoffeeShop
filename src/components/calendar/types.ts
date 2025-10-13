import { z } from 'zod';

// src/components/calendar/types.ts

/**
 * Represents a coffee shop event.
 */
export interface CoffeeEvent {
  id: string;
  title: string;
  start: string; // ISO Date string
  end: string; // ISO Date string
  description: string;
  isPrivate: boolean;
  backgroundColor?: string;
  isRecurring?: boolean;
  recurringPattern?: {
    type: 'daily' | 'weekly' | 'monthly';
    interval: number;
    daysOfWeek?: number[];
    endType: 'never' | 'count' | 'date';
    endCount?: number;
    endDate?: string;
  };
  location?: string;
}

/**
 * Props for the EventModal component.
 */
export interface EventModalProps {
  event: CoffeeEvent | null;
  date: Date | null;
  onClose: () => void;
  onSave: (event: Partial<CoffeeEvent>) => void;
  onDelete: (id: string) => void;
  isOwnerMode: boolean;
}

export const eventSchema = z.object({
  title: z.string().min(1, { message: "Title is required" }),
  start: z.string().min(1, { message: "Start date is required" }),
  end: z.string().min(1, { message: "End date is required" }),
  description: z.string().optional(),
  isPrivate: z.boolean().optional(),
  backgroundColor: z.string().optional(),
}).refine(data => new Date(data.start) < new Date(data.end), {
  message: "End date must be after start date",
  path: ["end"],
});

export type EventFormData = z.infer<typeof eventSchema>;
