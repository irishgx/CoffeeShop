import React, { useState, useCallback, Fragment } from 'react';
import { format } from 'date-fns';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, User, X, Calendar } from 'lucide-react';
import { Transition, Dialog } from '@headlessui/react';
import { shiftStorage } from '../../utils/jsonStorage';

type Shift = {
  id: string;
  employeeId: string;
  title: string;
  start: string;
  end: string;
  type: 'shift';
  allDay: boolean;
};

type Employee = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  color: string;
};

// Form schema for shift creation
const shiftSchema = z.object({
  employeeId: z.string().min(1, 'Please select an employee'),
  title: z.string().min(1, 'Shift title is required'),
  startDate: z.string().min(1, 'Start date is required'),
  startTime: z.string().min(1, 'Start time is required'),
  endDate: z.string().min(1, 'End date is required'),
  endTime: z.string().min(1, 'End time is required'),
  allDay: z.boolean(),
});

type ShiftFormData = z.infer<typeof shiftSchema>;

// API functions using JSON storage
const api = {
  listShifts: async (): Promise<Shift[]> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 300));
    return shiftStorage.load();
  },
  
  createShift: async (shift: Omit<Shift, 'id'>): Promise<Shift> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 300));
    return shiftStorage.add(shift);
  },
  
  updateShift: async (id: string, shift: Partial<Shift>): Promise<Shift> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 300));
    return shiftStorage.update(id, shift);
  },
  
  deleteShift: async (id: string): Promise<void> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 300));
    shiftStorage.delete(id);
  },
};

interface EmployeeScheduleProps {
  employees: Employee[];
  selectedEmployeeId?: string;
}

export const EmployeeSchedule: React.FC<EmployeeScheduleProps> = ({
  employees,
  selectedEmployeeId = 'all',
}) => {
  const queryClient = useQueryClient();
  const [calendarDate] = useState<Date>(new Date());
  const [isShiftModalOpen, setIsShiftModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(selectedEmployeeId);

  // Form setup
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<any>({
    resolver: zodResolver(shiftSchema),
    defaultValues: {
      allDay: false,
    },
  });

  const allDay = watch('allDay');

  // Fetch shifts
  const { data: shifts = [] } = useQuery<Shift[]>({
    queryKey: ['shifts'],
    queryFn: () => api.listShifts(),
  });

  // Filter shifts based on selected employee
  const filteredShifts = selectedEmployee === 'all'
    ? shifts
    : shifts.filter(shift => shift.employeeId === selectedEmployee);

  // Transform shifts to FullCalendar events with employee colors
  const calendarEvents = filteredShifts.map(shift => {
    const employee = employees.find(emp => emp.id === shift.employeeId);
    return {
      id: shift.id,
      title: shift.title,
      start: shift.start,
      end: shift.end,
      allDay: shift.allDay,
      backgroundColor: employee?.color || '#FF6B35',
      borderColor: employee?.color || '#FF6B35',
      textColor: '#ffffff',
    };
  });

  // Mutations
  const createShiftMutation = useMutation({
    mutationFn: (shift: Omit<Shift, 'id'>) => api.createShift(shift),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shifts'] });
      toast.success('Shift created successfully');
    },
    onError: () => {
      toast.error('Failed to create shift');
    },
  });

  const updateShiftMutation = useMutation({
    mutationFn: (shift: { id: string } & Partial<Shift>) => 
      api.updateShift(shift.id, shift),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shifts'] });
      toast.success('Shift updated successfully');
    },
    onError: () => {
      toast.error('Failed to update shift');
    },
  });

  const deleteShiftMutation = useMutation({
    mutationFn: (id: string) => api.deleteShift(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shifts'] });
      toast.success('Shift deleted successfully');
    },
    onError: () => {
      toast.error('Failed to delete shift');
    },
  });

  // Event handlers
  const handleDateSelect = useCallback((selectInfo: any) => {
    if (selectedEmployee === 'all') {
      toast.error('Please select an employee before creating a shift');
      return;
    }
    
    setValue('employeeId', selectedEmployee);
    setValue('startDate', format(selectInfo.start, 'yyyy-MM-dd'));
    setValue('endDate', format(selectInfo.end, 'yyyy-MM-dd'));
    setValue('startTime', format(selectInfo.start, 'HH:mm'));
    setValue('endTime', format(selectInfo.end, 'HH:mm'));
    setValue('allDay', selectInfo.allDay);
    setIsShiftModalOpen(true);
    selectInfo.view.calendar.unselect();
  }, [selectedEmployee, setValue]);

  const handleCreateShift = useCallback((data: ShiftFormData) => {
    const startDateTime = new Date(`${data.startDate}T${data.startTime}`);
    const endDateTime = new Date(`${data.endDate}T${data.endTime}`);
    
    createShiftMutation.mutate({
      title: data.title,
      start: startDateTime.toISOString(),
      end: endDateTime.toISOString(),
      allDay: data.allDay,
      type: 'shift',
      employeeId: data.employeeId,
    });
    
    setIsShiftModalOpen(false);
    reset();
  }, [createShiftMutation, reset]);

  const openShiftModal = useCallback(() => {
    if (selectedEmployee === 'all') {
      toast.error('Please select an employee before creating a shift');
      return;
    }
    setValue('employeeId', selectedEmployee);
    setIsShiftModalOpen(true);
  }, [selectedEmployee, setValue]);

  const handleEventClick = useCallback((clickInfo: any) => {
    if (confirm('Are you sure you want to delete this shift?')) {
      deleteShiftMutation.mutate(clickInfo.event.id);
    }
  }, [deleteShiftMutation]);

  const handleEventDrop = useCallback((dropInfo: any) => {
    updateShiftMutation.mutate({
      id: dropInfo.event.id,
      start: dropInfo.event.start,
      end: dropInfo.event.end,
    });
  }, [updateShiftMutation]);

  const handleEventResize = useCallback((resizeInfo: any) => {
    updateShiftMutation.mutate({
      id: resizeInfo.event.id,
      start: resizeInfo.event.start,
      end: resizeInfo.event.end,
    });
  }, [updateShiftMutation]);

  // Custom event renderer
  const renderEventContent = useCallback((eventInfo: any) => {
    const event = filteredShifts.find(s => s.id === eventInfo.event.id);
    const employee = event ? employees.find(e => e.id === event.employeeId) : null;
    
    return (
      <div className="p-1 h-full flex flex-col justify-center">
        <div className="font-semibold text-xs leading-tight truncate">{eventInfo.event.title}</div>
        <div className="text-xs opacity-90 leading-tight">
          {format(new Date(eventInfo.event.start), 'h:mma')} - {format(new Date(eventInfo.event.end), 'h:mma')}
        </div>
        {employee && selectedEmployee === 'all' && (
          <div className="text-xs opacity-75 leading-tight truncate">
            {employee.firstName} {employee.lastName[0]}.
          </div>
        )}
      </div>
    );
  }, [filteredShifts, employees, selectedEmployee]);

  return (
    <div className="mt-6">
      {/* Custom Calendar Styles */}
        <style>{`
        .fc {
          font-size: 0.875rem;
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
          border-color: hsl(var(--border) / 0.3);
          min-height: 22px;
        }
        .fc-timegrid-slot-lane {
          min-height: 45px;
        }
        .fc-timegrid-slot-label-cushion {
          padding: 0.5rem 0.25rem;
          min-height: 45px;
          display: flex;
          align-items: center;
        }
        .fc-timegrid-slot-table {
          min-height: 45px;
        }
        .fc-timegrid-slot-table tr {
          min-height: 45px;
        }
        .fc-timegrid-slot-table td {
          min-height: 45px;
          vertical-align: middle;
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
          /* Let FullCalendar props handle colors, but provide fallback */
          background-color: var(--event-bg, #FF6B35);
          border-color: var(--event-border, #FF6B35);
          color: #ffffff;
        }
        .fc-event:hover {
          opacity: 0.9;
        }
        .fc-timegrid-event {
          border-radius: 0.25rem;
          /* Let FullCalendar props handle colors, but provide fallback */
          background-color: var(--event-bg, #FF6B35);
          border-color: var(--event-border, #FF6B35);
          color: #ffffff;
        }
        .fc-scrollgrid {
          border: 1px solid hsl(var(--border));
          background-color: hsl(var(--card));
          box-shadow: 0 1px 3px 0 hsl(var(--border) / 0.1), 0 1px 2px 0 hsl(var(--border) / 0.06);
        }
        .fc-scrollgrid-sync-table {
          border: none;
        }
        .fc-timegrid-axis {
          border-color: hsl(var(--border));
        }
        .fc-timegrid-divider {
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
        .fc-timegrid-event {
          margin: 1px 2px;
        }
        .fc-timegrid-event-harness {
          margin: 1px 2px;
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
        .fc-scrollgrid {
          overflow: visible !important;
        }
        .fc-scrollgrid-section {
          overflow: visible !important;
        }
        .fc-timegrid-body {
          overflow: visible !important;
        }
      `}</style>

      {/* Employee Selector and Controls */}
      <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-muted-foreground" />
            <label htmlFor="employee-select" className="text-sm font-medium text-foreground">
              Employee:
            </label>
          </div>
          <select
            id="employee-select"
            value={selectedEmployee}
            onChange={(e) => setSelectedEmployee(e.target.value)}
            className="rounded-md border-input bg-background text-foreground shadow-sm focus:border-ring focus:ring-ring text-sm py-1.5 pl-3 pr-8"
          >
            <option value="all">All Employees</option>
            {employees.map((employee) => (
              <option key={employee.id} value={employee.id}>
                {employee.firstName} {employee.lastName}
              </option>
            ))}
          </select>
        </div>
        
        <button
          onClick={openShiftModal}
          className="group inline-flex items-center justify-center px-5 py-2.5 rounded-lg text-sm font-semibold text-primary-foreground bg-primary hover:bg-primary/90 active:bg-primary/95 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-all duration-200 shadow-md"
        >
          <Plus className="h-5 w-5 mr-2 text-primary-foreground transition-transform duration-300 ease-in-out group-hover:scale-110 group-hover:translate-y-[-1px] group-hover:text-amber-300" />
          <span>Add Shift</span>
        </button>
      </div>

      {/* Calendar Container with Better Sizing */}
      <div className="bg-card rounded-lg border-input shadow-md overflow-visible">
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="timeGridWeek"
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,timeGridDay',
          }}
          initialDate={calendarDate}
          editable={true}
          selectable={true}
          selectMirror={true}
          dayMaxEvents={2}
          weekends={true}
          nowIndicator={true}
          eventTimeFormat={{
            hour: '2-digit',
            minute: '2-digit',
            meridiem: false,
            hour12: true,
          }}
          events={calendarEvents}
          eventContent={renderEventContent}
          select={handleDateSelect}
          eventClick={handleEventClick}
          eventDrop={handleEventDrop}
          eventResize={handleEventResize}
          height={700}
          slotMinTime="06:00:00"
          slotMaxTime="22:00:00"
          allDaySlot={false}
          slotLabelInterval="01:00:00"
          slotDuration="01:00:00"
          dayHeaderFormat={{
            weekday: 'short',
            month: 'short',
            day: 'numeric'
          }}
          buttonText={{
            today: 'Today',
            month: 'Month',
            week: 'Week',
            day: 'Day'
          }}
          eventDisplay="block"
          dayMaxEventRows={3}
          moreLinkClick="popover"
          eventMaxStack={2}
        />
      </div>

      {/* Shift Creation Modal */}
      <Transition.Root show={isShiftModalOpen} as={Fragment}>
        <Dialog as="div" className="relative z-10" onClose={() => setIsShiftModalOpen(false)}>
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
          </Transition.Child>

          <div className="fixed inset-0 z-10 overflow-y-auto">
            <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                enterTo="opacity-100 translate-y-0 sm:scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              >
                <Dialog.Panel className="relative transform overflow-hidden rounded-xl bg-white px-6 pb-6 pt-6 text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg">
                  <div className="absolute right-4 top-4">
                    <button
                      type="button"
                      className="rounded-lg bg-gray-50 p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
                      onClick={() => setIsShiftModalOpen(false)}
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                  
                  <div className="flex items-center">
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-blue-100">
                      <Calendar className="h-5 w-5 text-blue-600" />
                    </div>
                    <div className="ml-4">
                      <Dialog.Title as="h3" className="text-xl font-semibold text-gray-900">
                        Create New Shift
                      </Dialog.Title>
                      <p className="text-sm text-gray-500 mt-1">
                        Add a new shift for the selected employee
                      </p>
                    </div>
                  </div>

                  <form onSubmit={handleSubmit(handleCreateShift)} className="mt-5 space-y-6">
                    <div>
                      <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                        Shift Title
                      </label>
                      <input
                        type="text"
                        {...register('title')}
                        className="block w-full rounded-lg border-input bg-background text-foreground shadow-sm focus:border-ring focus:ring-ring text-sm py-2.5 px-3"
                        placeholder="e.g., Morning Shift, Evening Shift"
                      />
                      {errors.title && (
                        <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 mb-2">
                          Start Date
                        </label>
                        <input
                          type="date"
                          {...register('startDate')}
                          className="block w-full rounded-lg border-input bg-background text-foreground shadow-sm focus:border-ring focus:ring-ring text-sm py-2.5 px-3"
                        />
                        {errors.startDate && (
                          <p className="mt-1 text-sm text-red-600">{errors.startDate.message}</p>
                        )}
                      </div>
                      <div>
                        <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 mb-2">
                          End Date
                        </label>
                        <input
                          type="date"
                          {...register('endDate')}
                          className="block w-full rounded-lg border-input bg-background text-foreground shadow-sm focus:border-ring focus:ring-ring text-sm py-2.5 px-3"
                        />
                        {errors.endDate && (
                          <p className="mt-1 text-sm text-red-600">{errors.endDate.message}</p>
                        )}
                      </div>
                    </div>

                    {!allDay && (
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="startTime" className="block text-sm font-medium text-gray-700 mb-2">
                            Start Time
                          </label>
                          <input
                            type="time"
                            {...register('startTime')}
                            className="block w-full rounded-lg border-input bg-background text-foreground shadow-sm focus:border-ring focus:ring-ring text-sm py-2.5 px-3"
                            step="900"
                          />
                          {errors.startTime && (
                            <p className="mt-1 text-sm text-red-600">{errors.startTime.message}</p>
                          )}
                        </div>
                        <div>
                          <label htmlFor="endTime" className="block text-sm font-medium text-gray-700 mb-2">
                            End Time
                          </label>
                          <input
                            type="time"
                            {...register('endTime')}
                            className="block w-full rounded-lg border-input bg-background text-foreground shadow-sm focus:border-ring focus:ring-ring text-sm py-2.5 px-3"
                            step="900"
                          />
                          {errors.endTime && (
                            <p className="mt-1 text-sm text-red-600">{errors.endTime.message}</p>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        {...register('allDay')}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label htmlFor="allDay" className="ml-3 block text-sm text-gray-900">
                        All day shift
                      </label>
                    </div>


                    <div className="flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-3 space-y-3 space-y-reverse sm:space-y-0">
                      <button
                        type="button"
                        className="w-full sm:w-auto inline-flex justify-center items-center px-4 py-2.5 border border-input shadow-sm text-sm font-medium rounded-lg text-foreground bg-background hover:bg-muted focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-ring transition-colors"
                        onClick={() => setIsShiftModalOpen(false)}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={createShiftMutation.isPending}
                        className="w-full sm:w-auto inline-flex justify-center items-center px-6 py-2.5 border border-transparent text-sm font-medium rounded-lg text-primary-foreground bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-ring disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                      >
                        {createShiftMutation.isPending ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            Creating...
                          </>
                        ) : (
                          <>
                            <Plus className="h-4 w-4 mr-2" />
                            Create Shift
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition.Root>
    </div>
  );
};
