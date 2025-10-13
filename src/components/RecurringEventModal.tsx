import React, { useState, useEffect } from 'react';
import { X, Save, Calendar, Clock, Repeat, Users, MapPin, Coffee } from 'lucide-react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import type { CoffeeEvent } from '../utils/eventsStorage';

interface RecurringEventModalProps {
  onClose: () => void;
  onSave: (events: CoffeeEvent[]) => void;
  baseEvent?: Partial<CoffeeEvent>;
}

interface RecurringPattern {
  type: 'daily' | 'weekly' | 'monthly';
  interval: number; // Every X days/weeks/months
  daysOfWeek?: number[]; // For weekly: [0,1,2,3,4,5,6] (Sunday=0)
  endType: 'never' | 'count' | 'date';
  endCount?: number;
  endDate?: Date;
}

const RecurringEventModal: React.FC<RecurringEventModalProps> = ({ onClose, onSave, baseEvent }) => {
  const [formData, setFormData] = useState({
    title: baseEvent?.title || '',
    description: baseEvent?.description || '',
    location: '',
    isPrivate: baseEvent?.isPrivate || false,
    backgroundColor: baseEvent?.backgroundColor || '#f59e0b'
  });

  const [startDate, setStartDate] = useState<Date | null>(baseEvent?.start ? new Date(baseEvent.start) : null);
  const [endDate, setEndDate] = useState<Date | null>(baseEvent?.end ? new Date(baseEvent.end) : null);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [endTime, setEndTime] = useState<Date | null>(null);

  const [pattern, setPattern] = useState<RecurringPattern>({
    type: 'weekly',
    interval: 1,
    daysOfWeek: [],
    endType: 'count',
    endCount: 4
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (baseEvent?.start && baseEvent?.end) {
      const start = new Date(baseEvent.start);
      const end = new Date(baseEvent.end);
      setStartDate(start);
      setEndDate(end);
      
      // Extract time components
      setStartTime(start);
      setEndTime(end);
    }
  }, [baseEvent]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Event title is required';
    }

    if (!startDate) {
      newErrors.startDate = 'Start date is required';
    }

    if (!endDate) {
      newErrors.endDate = 'End date is required';
    }

    if (startDate && endDate && endDate <= startDate) {
      newErrors.endDate = 'End date must be after start date';
    }

    if (pattern.type === 'weekly' && pattern.daysOfWeek?.length === 0) {
      newErrors.daysOfWeek = 'Select at least one day of the week';
    }

    if (pattern.endType === 'count' && (!pattern.endCount || pattern.endCount < 1)) {
      newErrors.endCount = 'End count must be at least 1';
    }

    if (pattern.endType === 'date' && (!pattern.endDate || pattern.endDate <= startDate!)) {
      newErrors.endDate = 'End date must be after start date';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const generateRecurringEvents = (): CoffeeEvent[] => {
    if (!startDate || !endDate || !startTime || !endTime) return [];

    const events: CoffeeEvent[] = [];
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    // Set time components
    start.setHours(startTime.getHours(), startTime.getMinutes(), 0, 0);
    end.setHours(endTime.getHours(), endTime.getMinutes(), 0, 0);

    const duration = end.getTime() - start.getTime();
    let currentDate = new Date(start);
    let eventCount = 0;

    const maxEvents = pattern.endType === 'count' ? pattern.endCount! : 1000;
    const endDateLimit = pattern.endType === 'date' ? pattern.endDate! : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000); // 1 year from now

    while (eventCount < maxEvents && currentDate <= endDateLimit) {
      const eventStart = new Date(currentDate);
      const eventEnd = new Date(eventStart.getTime() + duration);

      events.push({
        id: `recurring-${Date.now()}-${eventCount}`,
        title: formData.title,
        start: eventStart.toISOString(),
        end: eventEnd.toISOString(),
        description: formData.description,
        location: formData.location,
        isPrivate: formData.isPrivate,
        backgroundColor: formData.backgroundColor,
        isRecurring: true,
        recurringPattern: pattern
      });

      // Calculate next occurrence
      switch (pattern.type) {
        case 'daily':
          currentDate.setDate(currentDate.getDate() + pattern.interval);
          break;
        case 'weekly':
          if (pattern.daysOfWeek && pattern.daysOfWeek.length > 0) {
            // Find next occurrence of selected days
            let nextDate = new Date(currentDate);
            let found = false;
            
            for (let i = 0; i < 7 * pattern.interval; i++) {
              nextDate.setDate(nextDate.getDate() + 1);
              if (pattern.daysOfWeek.includes(nextDate.getDay())) {
                currentDate = new Date(nextDate);
                found = true;
                break;
              }
            }
            
            if (!found) {
              // If no more occurrences in this interval, move to next interval
              currentDate.setDate(currentDate.getDate() + (7 * pattern.interval));
            }
          } else {
            currentDate.setDate(currentDate.getDate() + (7 * pattern.interval));
          }
          break;
        case 'monthly':
          currentDate.setMonth(currentDate.getMonth() + pattern.interval);
          break;
      }

      eventCount++;
    }

    return events;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const events = generateRecurringEvents();
    if (events.length === 0) {
      setErrors({ general: 'No events could be generated with the current settings' });
      return;
    }

    await onSave(events);
    onClose();
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handlePatternChange = (field: keyof RecurringPattern, value: any) => {
    setPattern(prev => ({ ...prev, [field]: value }));
    if (errors[field as string]) {
      setErrors(prev => ({ ...prev, [field as string]: '' }));
    }
  };

  const toggleDayOfWeek = (day: number) => {
    const days = pattern.daysOfWeek || [];
    const newDays = days.includes(day) 
      ? days.filter(d => d !== day)
      : [...days, day].sort();
    
    handlePatternChange('daysOfWeek', newDays);
  };

  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-card rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-muted-foreground/20">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-semibold text-card-foreground flex items-center gap-2">
              <Repeat className="h-6 w-6" />
              Create Recurring Events
            </h3>
            <button
              onClick={onClose}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Event Details */}
          <div className="space-y-4">
            <h4 className="text-lg font-medium text-card-foreground flex items-center gap-2">
              <Coffee className="h-5 w-5" />
              Event Details
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Event Title *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg bg-background text-foreground ${
                    errors.title ? 'border-red-500' : 'border-muted-foreground/30'
                  }`}
                  placeholder="Enter event title"
                />
                {errors.title && (
                  <p className="text-red-500 text-sm mt-1">{errors.title}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Location
                </label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => handleInputChange('location', e.target.value)}
                  className="w-full px-3 py-2 border border-muted-foreground/30 rounded-lg bg-background text-foreground"
                  placeholder="Enter event location"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-muted-foreground/30 rounded-lg bg-background text-foreground"
                placeholder="Describe the recurring event"
              />
            </div>
          </div>

          {/* Date and Time */}
          <div className="space-y-4">
            <h4 className="text-lg font-medium text-card-foreground flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Date & Time
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Start Date *
                </label>
                <DatePicker
                  selected={startDate}
                  onChange={(date) => {
                    setStartDate(date);
                    if (errors.startDate) {
                      setErrors(prev => ({ ...prev, startDate: '' }));
                    }
                  }}
                  dateFormat="MMMM dd, yyyy"
                  className={`w-full px-3 py-2 border rounded-lg bg-background text-foreground ${
                    errors.startDate ? 'border-red-500' : 'border-muted-foreground/30'
                  }`}
                  placeholderText="Select start date"
                />
                {errors.startDate && (
                  <p className="text-red-500 text-sm mt-1">{errors.startDate}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  End Date *
                </label>
                <DatePicker
                  selected={endDate}
                  onChange={(date) => {
                    setEndDate(date);
                    if (errors.endDate) {
                      setErrors(prev => ({ ...prev, endDate: '' }));
                    }
                  }}
                  dateFormat="MMMM dd, yyyy"
                  minDate={startDate}
                  className={`w-full px-3 py-2 border rounded-lg bg-background text-foreground ${
                    errors.endDate ? 'border-red-500' : 'border-muted-foreground/30'
                  }`}
                  placeholderText="Select end date"
                />
                {errors.endDate && (
                  <p className="text-red-500 text-sm mt-1">{errors.endDate}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Start Time
                </label>
                <DatePicker
                  selected={startTime}
                  onChange={(date) => setStartTime(date)}
                  showTimeSelect
                  showTimeSelectOnly
                  timeIntervals={15}
                  dateFormat="h:mm aa"
                  className="w-full px-3 py-2 border border-muted-foreground/30 rounded-lg bg-background text-foreground"
                  placeholderText="Select start time"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  End Time
                </label>
                <DatePicker
                  selected={endTime}
                  onChange={(date) => setEndTime(date)}
                  showTimeSelect
                  showTimeSelectOnly
                  timeIntervals={15}
                  dateFormat="h:mm aa"
                  className="w-full px-3 py-2 border border-muted-foreground/30 rounded-lg bg-background text-foreground"
                  placeholderText="Select end time"
                />
              </div>
            </div>
          </div>

          {/* Recurring Pattern */}
          <div className="space-y-4">
            <h4 className="text-lg font-medium text-card-foreground flex items-center gap-2">
              <Repeat className="h-5 w-5" />
              Recurring Pattern
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Repeat Type
                </label>
                <select
                  value={pattern.type}
                  onChange={(e) => handlePatternChange('type', e.target.value)}
                  className="w-full px-3 py-2 border border-muted-foreground/30 rounded-lg bg-background text-foreground"
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Every {pattern.type === 'daily' ? 'days' : pattern.type === 'weekly' ? 'weeks' : 'months'}
                </label>
                <input
                  type="number"
                  min="1"
                  value={pattern.interval}
                  onChange={(e) => handlePatternChange('interval', parseInt(e.target.value) || 1)}
                  className="w-full px-3 py-2 border border-muted-foreground/30 rounded-lg bg-background text-foreground"
                />
              </div>
            </div>

            {/* Days of Week for Weekly */}
            {pattern.type === 'weekly' && (
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Days of Week *
                </label>
                <div className="grid grid-cols-7 gap-2">
                  {dayNames.map((day, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => toggleDayOfWeek(index)}
                      className={`p-2 text-sm rounded-lg border transition-colors ${
                        pattern.daysOfWeek?.includes(index)
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-background text-foreground border-muted-foreground/30 hover:bg-muted'
                      }`}
                    >
                      {day.substring(0, 3)}
                    </button>
                  ))}
                </div>
                {errors.daysOfWeek && (
                  <p className="text-red-500 text-sm mt-1">{errors.daysOfWeek}</p>
                )}
              </div>
            )}

            {/* End Conditions */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                End Condition
              </label>
              <div className="space-y-2">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="endType"
                    value="never"
                    checked={pattern.endType === 'never'}
                    onChange={(e) => handlePatternChange('endType', e.target.value)}
                    className="mr-2"
                  />
                  Never (ongoing)
                </label>
                <div className="flex items-center gap-2">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="endType"
                      value="count"
                      checked={pattern.endType === 'count'}
                      onChange={(e) => handlePatternChange('endType', e.target.value)}
                      className="mr-2"
                    />
                    After
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={pattern.endCount || ''}
                    onChange={(e) => handlePatternChange('endCount', parseInt(e.target.value) || 1)}
                    className="w-20 px-2 py-1 border border-muted-foreground/30 rounded bg-background text-foreground"
                    disabled={pattern.endType !== 'count'}
                  />
                  <span>occurrences</span>
                </div>
                <div className="flex items-center gap-2">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="endType"
                      value="date"
                      checked={pattern.endType === 'date'}
                      onChange={(e) => handlePatternChange('endType', e.target.value)}
                      className="mr-2"
                    />
                    Until
                  </label>
                  <DatePicker
                    selected={pattern.endDate}
                    onChange={(date) => handlePatternChange('endDate', date)}
                    dateFormat="MMMM dd, yyyy"
                    minDate={startDate}
                    className="px-3 py-1 border border-muted-foreground/30 rounded bg-background text-foreground"
                    placeholderText="Select end date"
                    disabled={pattern.endType !== 'date'}
                  />
                </div>
              </div>
              {errors.endCount && (
                <p className="text-red-500 text-sm mt-1">{errors.endCount}</p>
              )}
            </div>
          </div>

          {/* Preview */}
          {formData.title && startDate && endDate && (
            <div className="bg-muted/50 p-4 rounded-lg">
              <h4 className="text-lg font-medium text-card-foreground mb-2">Preview</h4>
              <p className="text-sm text-muted-foreground">
                This will create recurring events for "{formData.title}" starting from{' '}
                {startDate.toLocaleDateString()} with {pattern.type} repetition.
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2 pt-6 border-t border-muted-foreground/20">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-muted-foreground/30 rounded-lg hover:bg-muted transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-2"
            >
              <Save className="h-4 w-4" />
              Create Recurring Events
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RecurringEventModal;
