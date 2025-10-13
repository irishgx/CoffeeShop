import React, { useState, useEffect } from 'react';
import { X, Save, Trash2, Calendar, Users, MapPin, Phone, Mail, User, DollarSign, MessageSquare, Clock } from 'lucide-react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import type { QuoteRequest } from '../utils/quoteStorage';

interface QuoteModalProps {
  quote: QuoteRequest | null;
  onClose: () => void;
  onSave: (quote: QuoteRequest) => void;
  onDelete?: (id: string) => void;
}

const eventTypes = [
  { id: 'weddings', name: 'Weddings', minGuests: 50, basePrice: 2000 },
  { id: 'corporate', name: 'Corporate Events', minGuests: 20, basePrice: 1500 },
  { id: 'private', name: 'Private Parties', minGuests: 30, basePrice: 1200 },
  { id: 'community', name: 'Community Events', minGuests: 50, basePrice: 1000 },
  { id: 'other', name: 'Other', minGuests: 1, basePrice: 500 }
];

const QuoteModal: React.FC<QuoteModalProps> = ({ quote, onClose, onSave, onDelete }) => {
  const [formData, setFormData] = useState<QuoteRequest>({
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
  });

  const [errors, setErrors] = useState<Partial<QuoteRequest>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [eventDate, setEventDate] = useState<Date | null>(null);
  const [estimatedPrice, setEstimatedPrice] = useState(0);

  useEffect(() => {
    if (quote) {
      setFormData(quote);
      if (quote.eventDate) {
        setEventDate(new Date(quote.eventDate));
      }
    } else {
      // Reset form for new quote
      setFormData({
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
      });
      setEventDate(null);
    }
  }, [quote]);

  // Calculate estimated price based on event type and guest count
  useEffect(() => {
    if (formData.eventType && formData.guestCount > 0) {
      const eventTypeData = eventTypes.find(et => et.id === formData.eventType);
      if (eventTypeData) {
        const basePrice = eventTypeData.basePrice;
        const guestMultiplier = Math.max(1, formData.guestCount / eventTypeData.minGuests);
        const calculatedPrice = Math.round(basePrice * guestMultiplier);
        setEstimatedPrice(calculatedPrice);
      }
    } else {
      setEstimatedPrice(0);
    }
  }, [formData.eventType, formData.guestCount]);

  const validateForm = (): boolean => {
    const newErrors: Partial<QuoteRequest> = {};

    if (!formData.customerName.trim()) {
      newErrors.customerName = 'Customer name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    }

    if (!formData.eventType) {
      newErrors.eventType = 'Event type is required';
    }

    if (!eventDate) {
      newErrors.eventDate = 'Event date is required';
    }

    if (formData.guestCount <= 0) {
      newErrors.guestCount = 'Guest count must be greater than 0';
    }

    if (!formData.location.trim()) {
      newErrors.location = 'Location is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const quoteData: QuoteRequest = {
        ...formData,
        eventDate: eventDate?.toISOString() || '',
        updatedAt: new Date().toISOString(),
        id: quote?.id || `quote-${Date.now()}`
      };

      await onSave(quoteData);
      onClose();
    } catch (error) {
      console.error('Failed to save quote:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (quote?.id && onDelete) {
      if (window.confirm('Are you sure you want to delete this quote?')) {
        await onDelete(quote.id);
        onClose();
      }
    }
  };

  const handleInputChange = (field: keyof QuoteRequest, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-card rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-muted-foreground/20">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-semibold text-card-foreground">
              {quote ? 'Edit Quote' : 'Create New Quote'}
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
          {/* Customer Information */}
          <div className="space-y-4">
            <h4 className="text-lg font-medium text-card-foreground flex items-center gap-2">
              <User className="h-5 w-5" />
              Customer Information
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Customer Name *
                </label>
                <input
                  type="text"
                  value={formData.customerName}
                  onChange={(e) => handleInputChange('customerName', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg bg-background text-foreground ${
                    errors.customerName ? 'border-red-500' : 'border-muted-foreground/30'
                  }`}
                  placeholder="Enter customer name"
                />
                {errors.customerName && (
                  <p className="text-red-500 text-sm mt-1">{errors.customerName}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg bg-background text-foreground ${
                    errors.email ? 'border-red-500' : 'border-muted-foreground/30'
                  }`}
                  placeholder="Enter email address"
                />
                {errors.email && (
                  <p className="text-red-500 text-sm mt-1">{errors.email}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg bg-background text-foreground ${
                    errors.phone ? 'border-red-500' : 'border-muted-foreground/30'
                  }`}
                  placeholder="Enter phone number"
                />
                {errors.phone && (
                  <p className="text-red-500 text-sm mt-1">{errors.phone}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => handleInputChange('status', e.target.value)}
                  className="w-full px-3 py-2 border border-muted-foreground/30 rounded-lg bg-background text-foreground"
                >
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
            </div>
          </div>

          {/* Event Details */}
          <div className="space-y-4">
            <h4 className="text-lg font-medium text-card-foreground flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Event Details
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Event Type *
                </label>
                <select
                  value={formData.eventType}
                  onChange={(e) => handleInputChange('eventType', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg bg-background text-foreground ${
                    errors.eventType ? 'border-red-500' : 'border-muted-foreground/30'
                  }`}
                >
                  <option value="">Select event type</option>
                  {eventTypes.map(type => (
                    <option key={type.id} value={type.id}>
                      {type.name} (Min: {type.minGuests} guests)
                    </option>
                  ))}
                </select>
                {errors.eventType && (
                  <p className="text-red-500 text-sm mt-1">{errors.eventType}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Event Date *
                </label>
                <DatePicker
                  selected={eventDate}
                  onChange={(date) => {
                    setEventDate(date);
                    if (errors.eventDate) {
                      setErrors(prev => ({ ...prev, eventDate: undefined }));
                    }
                  }}
                  dateFormat="MMMM dd, yyyy"
                  minDate={new Date()}
                  className={`w-full px-3 py-2 border rounded-lg bg-background text-foreground ${
                    errors.eventDate ? 'border-red-500' : 'border-muted-foreground/30'
                  }`}
                  placeholderText="Select event date"
                />
                {errors.eventDate && (
                  <p className="text-red-500 text-sm mt-1">{errors.eventDate}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Guest Count *
                </label>
                <input
                  type="number"
                  min="1"
                  value={formData.guestCount || ''}
                  onChange={(e) => handleInputChange('guestCount', parseInt(e.target.value) || 0)}
                  className={`w-full px-3 py-2 border rounded-lg bg-background text-foreground ${
                    errors.guestCount ? 'border-red-500' : 'border-muted-foreground/30'
                  }`}
                  placeholder="Enter number of guests"
                />
                {errors.guestCount && (
                  <p className="text-red-500 text-sm mt-1">{errors.guestCount}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Location *
                </label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => handleInputChange('location', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg bg-background text-foreground ${
                    errors.location ? 'border-red-500' : 'border-muted-foreground/30'
                  }`}
                  placeholder="Enter event location"
                />
                {errors.location && (
                  <p className="text-red-500 text-sm mt-1">{errors.location}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Event Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-muted-foreground/30 rounded-lg bg-background text-foreground"
                placeholder="Describe the event details, special requirements, etc."
              />
            </div>
          </div>

          {/* Pricing Estimate */}
          {estimatedPrice > 0 && (
            <div className="bg-muted/50 p-4 rounded-lg">
              <h4 className="text-lg font-medium text-card-foreground flex items-center gap-2 mb-2">
                <DollarSign className="h-5 w-5" />
                Pricing Estimate
              </h4>
              <div className="text-2xl font-bold text-primary">
                ${estimatedPrice.toLocaleString()}
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                Based on {formData.eventType} for {formData.guestCount} guests
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-6 border-t border-muted-foreground/20">
            <div className="flex items-center gap-2">
              {quote && onDelete && (
                <button
                  type="button"
                  onClick={handleDelete}
                  className="px-4 py-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-2"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>
              )}
            </div>
            
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-muted-foreground/30 rounded-lg hover:bg-muted transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 disabled:opacity-50 transition-colors flex items-center gap-2"
              >
                <Save className="h-4 w-4" />
                {isSubmitting ? 'Saving...' : 'Save Quote'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default QuoteModal;
