import React, { useState, useEffect } from 'react';
import { X, Send, Calendar, Users, MapPin, Phone, Mail, User } from 'lucide-react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { eventsStorage, type CoffeeEvent } from '../utils/eventsStorage';

interface ManualEventFormProps {
  onClose: () => void;
  onSave: (event: CoffeeEvent) => void;
}

interface FormData {
  title: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  eventType: string;
  guestCount: string;
  location: string;
  description: string;
  isPrivate: boolean;
  backgroundColor: string;
}

const eventTypes = [
  { id: 'weddings', name: 'Weddings', minGuests: 50 },
  { id: 'corporate', name: 'Corporate Events', minGuests: 20 },
  { id: 'private', name: 'Private Parties', minGuests: 30 },
  { id: 'community', name: 'Community Events', minGuests: 50 },
  { id: 'other', name: 'Other', minGuests: 1 }
];

const ManualEventForm: React.FC<ManualEventFormProps> = ({ onClose, onSave }) => {
  const [formData, setFormData] = useState<FormData>({
    title: '',
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    eventType: '',
    guestCount: '',
    location: '',
    description: '',
    isPrivate: false,
    backgroundColor: '#f97316'
  });

  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [eventDate, setEventDate] = useState<Date | null>(null);
  const [startDateTime, setStartDateTime] = useState<Date | null>(null);
  const [endDateTime, setEndDateTime] = useState<Date | null>(null);

  // Initialize date pickers
  useEffect(() => {
    const today = new Date();
    today.setHours(9, 0, 0, 0);
    setEventDate(today);
    setStartDateTime(today);
    
    const endTime = new Date(today);
    endTime.setHours(10, 0, 0, 0);
    setEndDateTime(endTime);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear error when user starts typing
    if (errors[name as keyof FormData]) {
      setErrors(prev => ({
        ...prev,
        [name]: undefined
      }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<FormData> = {};
    
    if (!formData.title.trim()) newErrors.title = 'Event title is required';
    if (!formData.customerName.trim()) newErrors.customerName = 'Customer name is required';
    if (!formData.customerEmail.trim()) newErrors.customerEmail = 'Customer email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.customerEmail)) newErrors.customerEmail = 'Email is invalid';
    if (!formData.customerPhone.trim()) newErrors.customerPhone = 'Customer phone is required';
    if (!formData.eventType) newErrors.eventType = 'Event type is required';
    if (!startDateTime) newErrors.eventDate = 'Start date and time is required';
    else if (startDateTime < new Date()) newErrors.eventDate = 'Event date must be in the future';
    if (!endDateTime) newErrors.eventDate = 'End date and time is required';
    else if (endDateTime <= startDateTime) newErrors.eventDate = 'End time must be after start time';
    if (!formData.guestCount) newErrors.guestCount = 'Guest count is required';
    else if (isNaN(Number(formData.guestCount)) || Number(formData.guestCount) < 1) newErrors.guestCount = 'Please enter a valid number of guests';
    if (!formData.location.trim()) newErrors.location = 'Event location is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    
    try {
      // Create the event object using date picker states
      if (!startDateTime || !endDateTime) {
        setErrors({ title: 'Please select valid start and end times' });
        setIsSubmitting(false);
        return;
      }
      
      const newEvent: CoffeeEvent = {
        id: Date.now().toString(),
        title: formData.title,
        start: startDateTime.toISOString(),
        end: endDateTime.toISOString(),
        description: formData.description,
        isPrivate: formData.isPrivate,
        backgroundColor: formData.backgroundColor,
        customerName: formData.customerName,
        customerEmail: formData.customerEmail,
        customerPhone: formData.customerPhone,
        eventType: formData.eventType,
        guestCount: parseInt(formData.guestCount),
        location: formData.location
      };
      
      // Save to storage
      eventsStorage.add(newEvent);
      
      // Call the onSave callback
      onSave(newEvent);
      
      // Close the form
      onClose();
    } catch (error) {
      console.error('Failed to save event:', error);
      setErrors({ title: 'Failed to save event. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex justify-center items-center p-4">
      <div className="bg-card rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-card-foreground">Add Event Manually</h2>
            <button
              onClick={onClose}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Event Title */}
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-muted-foreground mb-1">
                Event Title *
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                className={`w-full px-4 py-2 border-0 bg-background text-foreground rounded-lg focus:ring-2 focus:ring-ring ${
                  errors.title ? 'ring-2 ring-red-500' : ''
                }`}
                placeholder="Enter event title"
              />
              {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title}</p>}
            </div>

            {/* Customer Information */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label htmlFor="customerName" className="block text-sm font-medium text-muted-foreground mb-1">
                  Customer Name *
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="text"
                    id="customerName"
                    name="customerName"
                    value={formData.customerName}
                    onChange={handleInputChange}
                    className={`w-full pl-10 pr-4 py-2 border-0 bg-background text-foreground rounded-lg focus:ring-2 focus:ring-ring ${
                      errors.customerName ? 'ring-2 ring-red-500' : ''
                    }`}
                    placeholder="Customer name"
                  />
                </div>
                {errors.customerName && <p className="mt-1 text-sm text-red-600">{errors.customerName}</p>}
              </div>

              <div>
                <label htmlFor="customerEmail" className="block text-sm font-medium text-muted-foreground mb-1">
                  Customer Email *
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="email"
                    id="customerEmail"
                    name="customerEmail"
                    value={formData.customerEmail}
                    onChange={handleInputChange}
                    className={`w-full pl-10 pr-4 py-2 border-0 bg-background text-foreground rounded-lg focus:ring-2 focus:ring-ring ${
                      errors.customerEmail ? 'ring-2 ring-red-500' : ''
                    }`}
                    placeholder="customer@email.com"
                  />
                </div>
                {errors.customerEmail && <p className="mt-1 text-sm text-red-600">{errors.customerEmail}</p>}
              </div>

              <div>
                <label htmlFor="customerPhone" className="block text-sm font-medium text-muted-foreground mb-1">
                  Customer Phone *
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="tel"
                    id="customerPhone"
                    name="customerPhone"
                    value={formData.customerPhone}
                    onChange={handleInputChange}
                    className={`w-full pl-10 pr-4 py-2 border-0 bg-background text-foreground rounded-lg focus:ring-2 focus:ring-ring ${
                      errors.customerPhone ? 'ring-2 ring-red-500' : ''
                    }`}
                    placeholder="(555) 123-4567"
                  />
                </div>
                {errors.customerPhone && <p className="mt-1 text-sm text-red-600">{errors.customerPhone}</p>}
              </div>
            </div>

            {/* Event Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="eventType" className="block text-sm font-medium text-muted-foreground mb-1">
                  Event Type *
                </label>
                <select
                  id="eventType"
                  name="eventType"
                  value={formData.eventType}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-2 border-0 bg-background text-foreground rounded-lg focus:ring-2 focus:ring-ring ${
                    errors.eventType ? 'ring-2 ring-red-500' : ''
                  }`}
                >
                  <option value="">Select event type</option>
                  {eventTypes.map((type) => (
                    <option key={type.id} value={type.id}>
                      {type.name} (Min. {type.minGuests} guests)
                    </option>
                  ))}
                </select>
                {errors.eventType && <p className="mt-1 text-sm text-red-600">{errors.eventType}</p>}
              </div>

              <div>
                <label htmlFor="guestCount" className="block text-sm font-medium text-muted-foreground mb-1">
                  Number of Guests *
                </label>
                <div className="relative">
                  <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="number"
                    id="guestCount"
                    name="guestCount"
                    min="1"
                    value={formData.guestCount}
                    onChange={handleInputChange}
                    className={`w-full pl-10 pr-4 py-2 border-0 bg-background text-foreground rounded-lg focus:ring-2 focus:ring-ring ${
                      errors.guestCount ? 'ring-2 ring-red-500' : ''
                    }`}
                    placeholder="50"
                  />
                </div>
                {errors.guestCount && <p className="mt-1 text-sm text-red-600">{errors.guestCount}</p>}
              </div>
            </div>

            {/* Date and Time */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="startDateTime" className="block text-sm font-medium text-muted-foreground mb-1">
                  Start Date & Time *
                </label>
                <DatePicker
                  selected={startDateTime}
                  onChange={(date) => {
                    setStartDateTime(date);
                    if (date) {
                      // Auto-set end time to 1 hour later
                      const endTime = new Date(date);
                      endTime.setHours(date.getHours() + 1);
                      setEndDateTime(endTime);
                    }
                  }}
                  showTimeSelect
                  timeFormat="HH:mm"
                  timeIntervals={15}
                  dateFormat="yyyy-MM-dd HH:mm"
                  className={`w-full px-4 py-2 border-0 bg-background text-foreground rounded-lg focus:ring-2 focus:ring-ring ${
                    errors.eventDate ? 'ring-2 ring-red-500' : ''
                  }`}
                  placeholderText="Select start date and time"
                  minDate={new Date()}
                />
                {errors.eventDate && <p className="mt-1 text-sm text-red-600">{errors.eventDate}</p>}
              </div>

              <div>
                <label htmlFor="endDateTime" className="block text-sm font-medium text-muted-foreground mb-1">
                  End Date & Time *
                </label>
                <DatePicker
                  selected={endDateTime}
                  onChange={(date) => setEndDateTime(date)}
                  showTimeSelect
                  timeFormat="HH:mm"
                  timeIntervals={15}
                  dateFormat="yyyy-MM-dd HH:mm"
                  className="w-full px-4 py-2 border-0 bg-background text-foreground rounded-lg focus:ring-2 focus:ring-ring"
                  placeholderText="Select end date and time"
                  minDate={startDateTime || new Date()}
                />
              </div>
            </div>

            {/* Location */}
            <div>
              <label htmlFor="location" className="block text-sm font-medium text-muted-foreground mb-1">
                Event Location *
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  className={`w-full pl-10 pr-4 py-2 border-0 bg-background text-foreground rounded-lg focus:ring-2 focus:ring-ring ${
                    errors.location ? 'ring-2 ring-red-500' : ''
                  }`}
                  placeholder="Venue name and address"
                />
              </div>
              {errors.location && <p className="mt-1 text-sm text-red-600">{errors.location}</p>}
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-muted-foreground mb-1">
                Event Description
              </label>
              <textarea
                id="description"
                name="description"
                rows={3}
                value={formData.description}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border-0 bg-background text-foreground rounded-lg focus:ring-2 focus:ring-ring"
                placeholder="Additional details about the event..."
              />
            </div>

            {/* Event Settings */}
            <div className="flex items-center space-x-6">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isPrivate"
                  name="isPrivate"
                  checked={formData.isPrivate}
                  onChange={handleInputChange}
                  className="h-4 w-4 text-primary border-0 bg-background rounded focus:ring-ring"
                />
                <label htmlFor="isPrivate" className="ml-2 text-sm font-medium text-muted-foreground">
                  Private Event
                </label>
              </div>

              <div className="flex items-center">
                <label htmlFor="backgroundColor" className="text-sm font-medium text-muted-foreground mr-2">
                  Event Color:
                </label>
                <input
                  type="color"
                  id="backgroundColor"
                  name="backgroundColor"
                  value={formData.backgroundColor}
                  onChange={handleInputChange}
                  className="h-8 w-16 border-0 rounded shadow-sm focus:ring-ring"
                />
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="group inline-flex items-center justify-center px-6 py-2 text-sm font-medium rounded-lg text-white bg-primary hover:bg-primary/90 active:bg-primary/95 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
              >
                {isSubmitting ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-4 w-4 text-primary-foreground transition-transform duration-300 ease-in-out group-hover:-rotate-[18deg] group-hover:scale-110 group-hover:text-amber-300" />
                    <span>Save Event</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ManualEventForm;
