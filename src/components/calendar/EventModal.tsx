// src/components/calendar/EventModal.tsx
import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Calendar as CalendarIcon, Edit, Trash2, Users, X, Clock, MapPin, Send } from 'lucide-react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import type { EventModalProps, EventFormData } from './types';
import { eventSchema } from './types';

const EventModal: React.FC<EventModalProps> = ({ event, date, onClose, onSave, onDelete, isOwnerMode }) => {
    const isNew = !event;
    const [isEditing, setIsEditing] = useState(isNew);
    const [startDate, setStartDate] = useState<Date | null>(null);
    const [endDate, setEndDate] = useState<Date | null>(null);

    const { register, handleSubmit, formState: { errors }, reset } = useForm<EventFormData>({
        resolver: zodResolver(eventSchema),
        defaultValues: {
            title: event?.title || '',
            start: event?.start ? event.start.substring(0, 16) : (date ? date.toISOString().split('T')[0] + 'T09:00:00' : ''),
            end: event?.end ? event.end.substring(0, 16) : (date ? date.toISOString().split('T')[0] + 'T10:00:00' : ''),
            description: event?.description || '',
            isPrivate: event?.isPrivate || false,
            backgroundColor: event?.backgroundColor || 'hsl(var(--primary))',
        }
    });

    useEffect(() => {
        reset({
            title: event?.title || '',
            start: event?.start ? event.start.substring(0, 16) : (date ? date.toISOString().split('T')[0] + 'T09:00:00' : ''),
            end: event?.end ? event.end.substring(0, 16) : (date ? date.toISOString().split('T')[0] + 'T10:00:00' : ''),
            description: event?.description || '',
            isPrivate: event?.isPrivate || false,
            backgroundColor: event?.backgroundColor || 'hsl(var(--primary))',
        });
        setIsEditing(isNew);
        
        // Set date picker values
        if (event?.start && event?.end) {
            setStartDate(new Date(event.start));
            setEndDate(new Date(event.end));
        } else if (date) {
            const start = new Date(date);
            start.setHours(9, 0, 0, 0);
            const end = new Date(start);
            end.setHours(10, 0, 0, 0);
            setStartDate(start);
            setEndDate(end);
        }
    }, [event, date, isNew, reset]);

    const handleSave = (data: EventFormData) => {
        // Get values from date pickers
        const startValue = startDate ? startDate.toISOString() : '';
        const endValue = endDate ? endDate.toISOString() : '';
        
        onSave({ 
            id: event?.id, 
            ...data, 
            start: startValue,
            end: endValue
        });
        onClose();
    };

    const handleDelete = () => {
        if (event && event.id) {
            onDelete(event.id);
            onClose();
        }
    };

    if (!isEditing && event) {
        return (
            <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex justify-center items-center p-4" onClick={onClose}>
                <div className="bg-card rounded-xl shadow-xl w-full max-w-md p-6 relative animate-in zoom-in-95 duration-300" onClick={e => e.stopPropagation()}>
                    <button onClick={onClose} className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"><X className="w-6 h-6" /></button>
                    <div className="flex items-center space-x-3 mb-4">
                        <CalendarIcon className="w-8 h-8 text-primary" />
                        <h3 className="text-2xl font-bold text-card-foreground line-clamp-1">{event.title}</h3>
                    </div>
                    
                    <div className="space-y-3 text-muted-foreground mb-6 border-b border-border pb-4">
                        <div className="flex items-center space-x-2">
                            <Clock className="w-5 h-5 text-primary flex-shrink-0" />
                            <p>
                                {new Date(event.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                - {new Date(event.end).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                        </div>
                        <div className="flex items-start space-x-2">
                            <MapPin className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                            <p>123 State Street, Pekin, IL 61554</p>
                        </div>
                        <div className="flex items-start space-x-2">
                            <Users className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                            <p className='text-sm italic'>{event.description}</p>
                        </div>
                    </div>

                    <button 
                        className="group w-full inline-flex items-center justify-center px-6 py-3 text-base font-medium rounded-lg text-white bg-primary hover:bg-primary/90 active:bg-primary/95 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 transition-all duration-300 no-underline"
                        onClick={() => alert(`Inquiry submitted for: ${event.title}`)}
                    >
                        <Send className="h-5 w-5 mr-2" />
                        Book Now or Send Inquiry
                    </button>
                    {isOwnerMode && (
                        <button 
                            className="mt-3 w-full inline-flex items-center justify-center px-6 py-3 text-sm font-medium rounded-lg text-primary bg-muted hover:bg-muted/80"
                            onClick={() => setIsEditing(true)}
                        >
                            <Edit className="h-4 w-4 mr-2" /> Edit Event (Owner)
                        </button>
                    )}
                </div>
            </div>
        );
    }
    
    return (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex justify-center items-center p-4" onClick={onClose}>
            <div className="bg-card rounded-xl shadow-xl w-full max-w-lg p-6 relative animate-in zoom-in-95 duration-300" onClick={e => e.stopPropagation()}>
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"><X className="w-6 h-6" /></button>
                <h3 className="text-2xl font-bold text-card-foreground mb-6">
                    {isNew ? 'Create New Event' : 'Edit Event (Owner Mode)'}
                </h3>
                
                <form onSubmit={handleSubmit(handleSave)} className="space-y-4">
                    <div>
                        <label htmlFor="title" className="block text-sm font-medium text-muted-foreground">Title</label>
                        <input type="text" id="title" {...register("title")} className="mt-1 block w-full rounded-md border-0 bg-background text-foreground shadow-sm focus:ring-ring" />
                        {errors.title && <p className="text-destructive text-sm mt-1">{errors.title.message}</p>}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="start" className="block text-sm font-medium text-muted-foreground">Start Time</label>
                            <DatePicker
                                selected={startDate}
                                onChange={(date) => {
                                    setStartDate(date);
                                    if (date) {
                                        const endDate = new Date(date);
                                        endDate.setHours(date.getHours() + 1);
                                        setEndDate(endDate);
                                    }
                                }}
                                showTimeSelect
                                timeFormat="HH:mm"
                                timeIntervals={15}
                                dateFormat="yyyy-MM-dd HH:mm"
                                className="mt-1 block w-full rounded-md border-0 bg-background text-foreground shadow-sm focus:ring-ring"
                                placeholderText="Select start date and time"
                            />
                            {errors.start && <p className="text-destructive text-sm mt-1">{errors.start.message}</p>}
                        </div>
                        <div>
                            <label htmlFor="end" className="block text-sm font-medium text-muted-foreground">End Time</label>
                            <DatePicker
                                selected={endDate}
                                onChange={(date) => setEndDate(date)}
                                showTimeSelect
                                timeFormat="HH:mm"
                                timeIntervals={15}
                                dateFormat="yyyy-MM-dd HH:mm"
                                className="mt-1 block w-full rounded-md border-0 bg-background text-foreground shadow-sm focus:ring-ring"
                                placeholderText="Select end date and time"
                                minDate={startDate || new Date()}
                            />
                            {errors.end && <p className="text-destructive text-sm mt-1">{errors.end.message}</p>}
                        </div>
                    </div>
                    
                    <div>
                        <label htmlFor="description" className="block text-sm font-medium text-muted-foreground">Description</label>
                        <textarea id="description" {...register("description")} rows={3} className="mt-1 block w-full rounded-md border-0 bg-background text-foreground shadow-sm focus:ring-ring"></textarea>
                    </div>
                    <div className="flex items-center space-x-4 pt-2">
                        <div className="flex items-center">
                            <input type="checkbox" id="isPrivate" {...register("isPrivate")} className="h-4 w-4 text-primary border-0 bg-background rounded focus:ring-ring" />
                            <label htmlFor="isPrivate" className="ml-2 text-sm font-medium text-muted-foreground">Private Booking</label>
                        </div>
                        <div>
                            <label htmlFor="backgroundColor" className="block text-sm font-medium text-muted-foreground">Color</label>
                            <input type="color" id="backgroundColor" {...register("backgroundColor")} className="mt-1 h-8 w-16 border-0 rounded shadow-sm focus:ring-ring" />
                        </div>
                    </div>

                    <div className="mt-8 flex justify-between space-x-3">
                        {event && (
                            <button 
                                type="button"
                                onClick={handleDelete}
                                className="flex-shrink-0 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-destructive-foreground bg-destructive hover:bg-destructive/90 transition-colors"
                            >
                                <Trash2 className="h-5 w-5 mr-2" /> Delete
                            </button>
                        )}
                        <button 
                            type="submit"
                            className={`w-full inline-flex justify-center items-center px-6 py-3 text-base font-medium rounded-lg text-white bg-primary hover:bg-primary/90 active:bg-primary/95 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 transition-all duration-300`}
                        >
                            <Edit className="h-5 w-5 mr-2" /> {isNew ? 'Create Event' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EventModal;