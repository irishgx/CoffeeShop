import React, { useReducer, useState } from 'react';
import { Star, Users, Heart, Briefcase, Gift, Send } from 'lucide-react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import type { FormData } from '../components/events/api';
import { quoteStorage } from '../utils/quoteStorage';

interface EventType {
  id: string;
  name: string;
  description: string;
  icon: React.ReactElement;
  minGuests: number;
  popular: boolean;
}

// 1. State and Action Types
interface FormState {
  formData: FormData;
  errors: Partial<FormData>;
  isSubmitting: boolean;
  submitSuccess: boolean;
}

type FormAction =
  | { type: 'SET_FIELD'; payload: { field: keyof FormData; value: string } }
  | { type: 'SET_ERRORS'; payload: Partial<FormData> }
  | { type: 'SUBMIT_START' }
  | { type: 'SUBMIT_SUCCESS' }
  | { type: 'RESET_FORM' };

// 2. Initial State
const initialFormState: FormState = {
  formData: {
    name: '',
    email: '',
    phone: '',
    eventType: '',
    eventDate: '',
    guestCount: '',
    location: '',
    message: ''
  },
  errors: {},
  isSubmitting: false,
  submitSuccess: false,
};

// 3. Reducer Function
const formReducer = (state: FormState, action: FormAction): FormState => {
  switch (action.type) {
    case 'SET_FIELD':
      return {
        ...state,
        formData: { ...state.formData, [action.payload.field]: action.payload.value },
        errors: { ...state.errors, [action.payload.field]: undefined },
      };
    case 'SET_ERRORS':
      return { ...state, errors: action.payload };
    case 'SUBMIT_START':
      return { ...state, isSubmitting: true };
    case 'SUBMIT_SUCCESS':
      return { ...state, isSubmitting: false, submitSuccess: true, formData: initialFormState.formData };
    case 'RESET_FORM':
      return { ...initialFormState };
    default:
      return state;
  }
};

const Events: React.FC = () => {
  const [state, dispatch] = useReducer(formReducer, initialFormState);
  const { formData, errors, isSubmitting, submitSuccess } = state;
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const eventTypes: EventType[] = [
    {
      id: 'weddings',
      name: 'Weddings',
      description: 'Make your special day even more memorable with our premium coffee bar service.',
      icon: <Heart className="h-6 w-6" />,
      minGuests: 50,
      popular: true
    },
    {
      id: 'corporate',
      name: 'Corporate Events',
      description: 'Impress clients and employees with professional barista service at your next corporate function.',
      icon: <Briefcase className="h-6 w-6" />,
      minGuests: 20,
      popular: false
    },
    {
      id: 'private',
      name: 'Private Parties',
      description: 'Elevate your private celebrations with artisanal coffee and expert baristas.',
      icon: <Gift className="h-6 w-6" />,
      minGuests: 30,
      popular: false
    },
    {
      id: 'community',
      name: 'Community Events',
      description: 'Perfect for local gatherings, fundraisers, and community celebrations.',
      icon: <Users className="h-6 w-6" />,
      minGuests: 50,
      popular: true
    }
  ];

  const validateForm = (): boolean => {
    const newErrors: Partial<FormData> = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email is invalid';
    if (!formData.phone) newErrors.phone = 'Phone number is required';
    if (!formData.eventType) newErrors.eventType = 'Event type is required';
    if (!selectedDate) newErrors.eventDate = 'Event date is required';
    else if (selectedDate < new Date()) newErrors.eventDate = 'Event date must be in the future';
    if (!formData.guestCount) newErrors.guestCount = 'Guest count is required';
    else if (isNaN(Number(formData.guestCount)) || Number(formData.guestCount) < 1) newErrors.guestCount = 'Please enter a valid number of guests';
    if (!formData.location) newErrors.location = 'Location is required';
    dispatch({ type: 'SET_ERRORS', payload: newErrors });
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    dispatch({ type: 'SET_FIELD', payload: { field: name as keyof FormData, value } });
  };

  const handleEventTypeSelect = (eventTypeId: string) => {
    dispatch({ type: 'SET_FIELD', payload: { field: 'eventType', value: eventTypeId } });
  };

  const handleDateChange = (date: Date | null) => {
    setSelectedDate(date);
    if (date) {
      const dateString = date.toISOString().split('T')[0];
      dispatch({ type: 'SET_FIELD', payload: { field: 'eventDate', value: dateString } });
    } else {
      dispatch({ type: 'SET_FIELD', payload: { field: 'eventDate', value: '' } });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      dispatch({ type: 'SUBMIT_START' });
      try {
        // Store the quote request in JSON storage
        const quoteRequest = quoteStorage.add({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          eventType: formData.eventType,
          eventDate: formData.eventDate,
          guestCount: formData.guestCount,
          location: formData.location,
          message: formData.message,
        });
        
        console.log('Quote request stored:', quoteRequest);
        dispatch({ type: 'SUBMIT_SUCCESS' });
      } catch (error) {
        console.error('Submission failed:', error);
        dispatch({ type: 'SET_ERRORS', payload: { message: 'Submission failed. Please try again.' } });
      }
    }
  };

  const testimonials = [
    {
      id: 1,
      quote: "The coffee bar was the highlight of our wedding! Our guests couldn't stop raving about the quality and presentation. The baristas were professional and added such a special touch to our special day.",
      author: "Sarah & Mike",
      role: "Wedding Couple",
      rating: 5,
      image: "https://images.unsplash.com/photo-1542171243-e66085a528cc?auto=format&fit=crop&w=400&q=80"
    },
    {
      id: 2,
      quote: "Professional, punctual, and amazing coffee. Our corporate event was a huge success thanks to their service. The mobile coffee bar was a huge hit with our team and clients alike.",
      author: "Jennifer K.",
      role: "Event Coordinator, TechCorp Inc.",
      rating: 5,
      image: "https://images.unsplash.com/photo-1549444747-d1d6a6983750?auto=format&fit=crop&w=400&q=80"
    },
    {
      id: 3,
      quote: "The baristas were so friendly and the coffee was exceptional. Made our community fair a hit! We received countless compliments and will definitely be booking again for next year's event.",
      author: "Marcus T.",
      role: "Director, Local Community Center",
      rating: 5,
      image: "https://images.unsplash.com/photo-1506748686214-e91715b7a195?auto=format&fit=crop&w=400&q=80"
    },
    {
      id: 4,
      quote: "We've used their services for three years running at our annual fundraiser. The coffee is consistently excellent and their team is a pleasure to work with. They've become an essential part of our event.",
      author: "Amanda R.",
      role: "Nonprofit Organizer",
      rating: 5,
      image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=400&q=80"
    },
    {
      id: 5,
      quote: "I was skeptical about having a coffee bar at our product launch, but it was hands down the best decision we made. The baristas were engaging and the coffee was a great conversation starter.",
      author: "David L.",
      role: "Marketing Director",
      rating: 5,
      image: "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=400&q=80"
    },
    {
      id: 6,
      quote: "As a wedding planner, I've worked with many vendors, but this coffee service stands out. Their attention to detail and exceptional service made my job so much easier. The couple and guests were thrilled!",
      author: "Emily S.",
      role: "Professional Wedding Planner",
      rating: 5,
      image: "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=facearea&w=256&h=256&facepad=2&q=80"
    }
  ];

  

  const renderStars = (rating: number) => {
    return Array(5).fill(0).map((_, i) => (
      <Star
        key={i}
        className={`h-5 w-5 ${i < rating ? 'text-primary fill-current' : 'text-muted-foreground/50'}`}
        aria-hidden="true"
      />
    ));
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      {/* Hero Section */}
      <section className="relative h-[75vh] md:h-[32rem] flex items-center justify-center w-full overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-scroll md:bg-fixed" 
          style={{ 
            backgroundImage: `url(https://plus.unsplash.com/premium_photo-1723554025959-77f7da4f59a4?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D)`,
          }} 
        />
        <div className="absolute inset-0 bg-black/60" />
        <div className="relative z-10 text-center px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6">
            Elevate Your Next Event
          </h1>
          <p className="text-xl md:text-2xl text-gray-200 mb-8 max-w-3xl mx-auto">
            Premium coffee bar service that makes your special occasions unforgettable
          </p>
          <a
            href="#contact"
            className="group inline-flex items-center justify-center px-8 py-3 text-base font-medium rounded-lg text-white bg-primary hover:bg-primary/90 active:bg-primary/95 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 transition-all duration-300 no-underline hover:no-underline md:py-4 md:text-lg md:px-10"
          >
            <span className="flex items-center">
              <Send className="mr-2 w-5 h-5 text-primary-foreground transition-transform duration-300 ease-in-out will-change-transform group-hover:-rotate-[18deg] group-hover:scale-110 group-hover:text-amber-300" aria-hidden="true" style={{ willChange: 'transform' }}
              />
              <span>Request a Quote</span>
            </span>
          </a>
        </div>
      </section>

      {/* Event Types */}
      <section className="py-16 bg-muted">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold text-foreground sm:text-4xl">
              Our Event Services
            </h2>
            <p className="mt-3 max-w-2xl mx-auto text-xl text-muted-foreground sm:mt-4">
              Perfect for any occasion, from intimate gatherings to large celebrations
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {eventTypes.map((event) => (
              <div 
                key={event.id}
                onClick={() => handleEventTypeSelect(event.id)}
                className={`relative bg-card rounded-2xl overflow-hidden shadow-custom-lg dark:shadow-lg transition-all duration-300 cursor-pointer hover:shadow-xl transform hover:-translate-y-1 border-2 ${
                  formData.eventType === event.id 
                    ? 'border-primary ring-2 ring-primary' 
                    : 'border-transparent hover:border-primary/30'
                }`}
              >
                {event.popular && (
                  <div className="absolute top-4 right-4 bg-amber-100 text-amber-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                    Popular
                  </div>
                )}
                <div className="p-6 text-center">
                  <div className="mx-auto h-16 w-16 rounded-full bg-primary/10 dark:bg-primary/20 flex items-center justify-center text-primary mb-4">
                    {event.icon}
                  </div>
                  <h3 className="text-lg font-semibold text-card-foreground mb-2">
                    {event.name}
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    {event.description}
                  </p>
                  <div className="mt-4 text-sm text-muted-foreground">
                    Min. {event.minGuests} guests
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Form */}
      <section id="contact" className="py-16 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-card shadow-custom-lg dark:shadow-xl rounded-2xl overflow-hidden">
            <div className="grid md:grid-cols-2">
              <div className="p-8">
                <h2 className="text-2xl font-bold text-card-foreground mb-6">
                  Request a Quote
                </h2>
                
                {submitSuccess ? (
                  <div className="text-center py-12">
                    <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100">
                      <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <h3 className="mt-3 text-lg font-medium text-card-foreground">Thank you!</h3>
                    <p className="mt-2 text-sm text-muted-foreground">
                      We've received your request and will contact you shortly to discuss the details of your event.
                    </p>
                    <div className="mt-6">
                      <button
                        onClick={() => {
                          dispatch({ type: 'RESET_FORM' });
                          setSelectedDate(null);
                        }}
                        className="group inline-flex items-center justify-center px-6 py-3 text-base font-medium rounded-lg text-white bg-primary hover:bg-primary/90 active:bg-primary/95 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 transition-all duration-300 no-underline"
                      >
                        <span className="flex items-center">
                          <Send className="mr-2 w-5 h-5 text-primary-foreground transition-transform duration-300 ease-in-out will-change-transform group-hover:-rotate-[18deg] group-hover:scale-110 group-hover:text-amber-300" aria-hidden="true" style={{ willChange: 'transform' }}
              />
                          <span>Submit Another Request</span>
                        </span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium text-muted-foreground mb-1">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-2 border bg-background text-foreground ${
                          errors.name ? 'border-red-500' : 'border-muted-foreground/50'
                        } rounded-lg focus:ring-2 focus:ring-ring focus:border-ring`}
                        style={{ backgroundColor: 'hsl(var(--input))', color: 'hsl(var(--foreground))' }}
                      />
                      {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="email" className="block text-sm font-medium text-muted-foreground mb-1">
                          Email *
                        </label>
                        <input
                          type="email"
                          id="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          className={`w-full px-4 py-2 border bg-background text-foreground ${
                            errors.email ? 'border-red-500' : 'border-muted-foreground/50'
                          } rounded-lg focus:ring-2 focus:ring-ring focus:border-ring`}
                          style={{ backgroundColor: 'hsl(var(--input))', color: 'hsl(var(--foreground))' }}
                        />
                        {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
                      </div>
                      <div>
                        <label htmlFor="phone" className="block text-sm font-medium text-muted-foreground mb-1">
                          Phone *
                        </label>
                        <input
                          type="tel"
                          id="phone"
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          className={`w-full px-4 py-2 border bg-background text-foreground ${
                            errors.phone ? 'border-red-500' : 'border-muted-foreground/50'
                          } rounded-lg focus:ring-2 focus:ring-ring focus:border-ring`}
                          style={{ backgroundColor: 'hsl(var(--input))', color: 'hsl(var(--foreground))' }}
                        />
                        {errors.phone && <p className="mt-1 text-sm text-red-600">{errors.phone}</p>}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-muted-foreground mb-1">
                        Event Type *
                      </label>
                      <select
                        id="eventType"
                        name="eventType"
                        value={formData.eventType}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-2 border bg-background text-foreground ${
                          errors.eventType ? 'border-red-500' : 'border-muted-foreground/50'
                        } rounded-lg focus:ring-2 focus:ring-ring focus:border-ring`}
                        style={{ backgroundColor: 'hsl(var(--input))', color: 'hsl(var(--foreground))' }}
                      >
                        <option value="">Select an event type</option>
                        {eventTypes.map((event) => (
                          <option key={event.id} value={event.id}>
                            {event.name} (Min. {event.minGuests} guests)
                          </option>
                        ))}
                      </select>
                      {errors.eventType && <p className="mt-1 text-sm text-red-600">{errors.eventType}</p>}
                      {errors.eventType && <p className="mt-1 text-sm text-red-600">{errors.eventType}</p>}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="eventDate" className="block text-sm font-medium text-muted-foreground mb-1">
                          Event Date *
                        </label>
                        <DatePicker
                          selected={selectedDate}
                          onChange={handleDateChange}
                          minDate={new Date()}
                          dateFormat="yyyy-MM-dd"
                          placeholderText="Select event date"
                          className={`w-full px-4 py-2 border bg-input text-foreground ${
                            errors.eventDate ? 'border-red-500' : 'border-muted-foreground/50'
                          } rounded-lg focus:ring-2 focus:ring-ring focus:border-ring`}
                          wrapperClassName="w-full"
                        />
                        {errors.eventDate && <p className="mt-1 text-sm text-red-600">{errors.eventDate}</p>}
                      </div>
                      <div>
                        <label htmlFor="guestCount" className="block text-sm font-medium text-muted-foreground mb-1">
                          Number of Guests *
                        </label>
                        <input
                          type="number"
                          id="guestCount"
                          name="guestCount"
                          min="1"
                          value={formData.guestCount}
                          onChange={handleInputChange}
                          className={`w-full px-4 py-2 border bg-background text-foreground ${
                            errors.guestCount ? 'border-red-500' : 'border-muted-foreground/50'
                          } rounded-lg focus:ring-2 focus:ring-ring focus:border-ring`}
                          style={{ backgroundColor: 'hsl(var(--input))', color: 'hsl(var(--foreground))' }}
                        />
                        {errors.guestCount && <p className="mt-1 text-sm text-red-600">{errors.guestCount}</p>}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="location" className="block text-sm font-medium text-muted-foreground mb-1">
                        Event Location *
                      </label>
                      <input
                        type="text"
                        id="location"
                        name="location"
                        value={formData.location}
                        onChange={handleInputChange}
                        placeholder="Venue name and address"
                        className={`w-full px-4 py-2 border bg-background text-foreground ${
                          errors.location ? 'border-red-500' : 'border-muted-foreground/50'
                        } rounded-lg focus:ring-2 focus:ring-ring focus:border-ring`}
                        style={{ backgroundColor: 'hsl(var(--input))', color: 'hsl(var(--foreground))' }}
                      />
                      {errors.location && <p className="mt-1 text-sm text-red-600">{errors.location}</p>}
                    </div>

                    <div>
                      <label htmlFor="message" className="block text-sm font-medium text-muted-foreground mb-1">
                        Tell us about your event
                      </label>
                      <textarea
                        id="message"
                        name="message"
                        rows={4}
                        value={formData.message}
                        onChange={handleInputChange}
                        placeholder="Any special requests, dietary restrictions, or additional details..."
                        className={`w-full px-4 py-2 border bg-background text-foreground ${
                          errors.message ? 'border-red-500' : 'border-muted-foreground/50'
                        } rounded-lg focus:ring-2 focus:ring-ring focus:border-ring`}
                        style={{ backgroundColor: 'hsl(var(--input))', color: 'hsl(var(--foreground))' }}
                      />
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="group w-full flex justify-center items-center py-3 px-6 border border-transparent rounded-lg shadow-sm text-base font-medium text-white bg-primary hover:bg-primary/90 active:bg-primary/95 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
                      >
                        <span className="flex items-center">
                          {isSubmitting ? (
                            <>
                              <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              <span>Sending...</span>
                            </>
                          ) : (
                            <>
                              <Send className="mr-2 w-5 h-5 text-primary-foreground transition-transform duration-300 ease-in-out will-change-transform group-hover:-rotate-[18deg] group-hover:scale-110 group-hover:text-amber-300" aria-hidden="true" style={{ willChange: 'transform' }}
              />
                              <span>Send Request</span>
                            </>
                          )}
                        </span>
                      </button>
                    </div>
                  </form>
                )}
              </div>

              <div className="bg-muted p-8">
                <div className="h-full flex flex-col">
                  <h2 className="text-2xl font-bold text-foreground mb-6">
                    Why Choose Us
                  </h2>
                  
                  <div className="space-y-6">
                    <div className="flex items-start">
                      <div className="flex-shrink-0 h-10 w-10 rounded-full bg-amber-100 dark:bg-amber-900/50 flex items-center justify-center text-amber-600 dark:text-amber-400">
                        <Star className="h-5 w-5" />
                      </div>
                      <div className="ml-4">
                        <h3 className="text-lg font-medium text-foreground">Premium Quality</h3>
                        <p className="mt-1 text-muted-foreground">
                          We use only the finest specialty coffee beans, freshly roasted and brewed to perfection.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start">
                      <div className="flex-shrink-0 h-10 w-10 rounded-full bg-amber-100 dark:bg-amber-900/50 flex items-center justify-center text-amber-600 dark:text-amber-400">
                        <Users className="h-5 w-5" />
                      </div>
                      <div className="ml-4">
                        <h3 className="text-lg font-medium text-foreground">Experienced Baristas</h3>
                        <p className="mt-1 text-muted-foreground">
                          Our professional baristas are trained to deliver exceptional service with a smile.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start">
                      <div className="flex-shrink-0 h-10 w-10 rounded-full bg-amber-100 dark:bg-amber-900/50 flex items-center justify-center text-amber-600 dark:text-amber-400">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="ml-4">
                        <h3 className="text-lg font-medium text-foreground">Fully Insured</h3>
                        <p className="mt-1 text-muted-foreground">
                          We're fully licensed and insured for your peace of mind at every event.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start">
                      <div className="flex-shrink-0 h-10 w-10 rounded-full bg-amber-100 dark:bg-amber-900/50 flex items-center justify-center text-amber-600 dark:text-amber-400">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="ml-4">
                        <h3 className="text-lg font-medium text-foreground">Customizable Options</h3>
                        <p className="mt-1 text-muted-foreground">
                          Tailored packages to fit your specific event needs and preferences.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-auto pt-8">
                    <h3 className="text-lg font-medium text-foreground mb-4">
                      Have questions?
                    </h3>
                    <div className="space-y-2">
                      <div className="flex">
                        <svg className="h-6 w-6 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        <a href="mailto:events@coffeeshop.com" className="ml-3 text-base text-muted-foreground hover:text-foreground">
                          events@coffeeshop.com
                        </a>
                      </div>
                      <div className="flex">
                        <svg className="h-6 w-6 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                        <a href="tel:+15551234567" className="ml-3 text-base text-muted-foreground hover:text-foreground">
                          (555) 123-4567
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 bg-muted">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold text-foreground sm:text-4xl">
              What Our Clients Say
            </h2>
            <p className="mt-3 max-w-2xl mx-auto text-xl text-muted-foreground sm:mt-4">
              Don't just take our word for it - hear from our satisfied clients
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {testimonials.slice(0, 3).map((testimonial) => (
              <div key={testimonial.id} className="bg-card rounded-2xl shadow-lg p-6 flex flex-col h-full">
                <div className="flex items-center mb-4">
                  <img 
                    className="h-12 w-12 rounded-full object-cover" 
                    src={testimonial.image} 
                    alt={testimonial.author} 
                  />
                  <div className="ml-4">
                    <h4 className="font-medium text-card-foreground">{testimonial.author}</h4>
                    <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                  </div>
                </div>
                <div className="flex mb-3">
                  {renderStars(testimonial.rating)}
                </div>
                <blockquote className="flex-grow">
                  <p className="text-muted-foreground text-sm sm:text-base italic leading-relaxed">"{testimonial.quote}"</p>
                </blockquote>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section 
        className="relative"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D')`,
          backgroundSize: 'cover',
          backgroundPosition: 'left center',
          backgroundRepeat: 'no-repeat'
        }}
      >
        {/* Gradient overlay from image to orange */}
        <div 
          className="absolute inset-0"
          style={{
            background: `linear-gradient(to right, 
              transparent 0%, 
              transparent 40%, 
              hsl(var(--primary)) 60%, 
              hsl(var(--primary)) 100%
            )`
          }}
        />
        <div className="relative z-10 max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:py-16 lg:px-8 lg:flex lg:items-center lg:justify-between">
          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl" style={{ textShadow: '1px 1px 2px rgba(0,0,0,0.5)' }}>
            <span className="block">Ready to book your event?</span>
            <span className="block text-primary-100">Let's make it special together.</span>
          </h2>
          <div className="mt-8 flex gap-3 lg:mt-0 lg:flex-shrink-0">
            <div className="inline-flex rounded-md shadow">
              <a
                href="#contact"
                className="group inline-flex items-center justify-center px-6 py-3 text-base font-medium rounded-lg text-primary bg-white hover:bg-white/90 active:bg-white/95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary/50 transition-all duration-200 no-underline hover:no-underline shadow-sm hover:shadow-md"
              >
                <span className="flex items-center">
                  <Send 
                    className="mr-2 w-5 h-5 text-primary transition-transform duration-300 ease-in-out will-change-transform group-hover:-rotate-[18deg] group-hover:scale-110 group-hover:text-amber-300" 
                    style={{ willChange: 'transform' }}
                    aria-hidden="true"
                  />
                  <span>Get Started</span>
                </span>
              </a>
            </div>
            <div className="inline-flex rounded-md shadow">
              <a
                href="tel:+15551234567"
                className="group inline-flex items-center justify-center px-6 py-3 text-base font-medium rounded-lg text-white bg-primary hover:bg-primary/90 active:bg-primary/95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary/50 transition-all duration-200 no-underline hover:no-underline shadow-sm hover:shadow-md"
              >
                <span className="flex items-center">
                  <svg 
                    className="w-6 h-6 mr-2 text-white group-hover:text-amber-300 transition-all duration-300 transform group-hover:-translate-y-0.5 group-hover:scale-105"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                    style={{ willChange: 'transform' }}
                  >
                    <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                  </svg>
                  <span>Call Us Now</span>
                </span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Events;