// src/utils/shiftStorage.ts
import { shiftStorage as baseShiftStorage } from './jsonStorage';

export interface Shift {
  id: string;
  employeeId: string;
  title: string;
  start: string;
  end: string;
  type: 'shift';
  allDay: boolean;
}

export interface ShiftWithEmployee extends Shift {
  employee: {
    id: string;
    firstName: string;
    lastName: string;
    color: string;
  };
}

// Helper function to check if a shift is currently active
export const isShiftActive = (shift: Shift): boolean => {
  const now = new Date();
  const startTime = new Date(shift.start);
  const endTime = new Date(shift.end);
  
  return now >= startTime && now <= endTime;
};

// Helper function to get shifts for a specific date
export const getShiftsForDate = (shifts: Shift[], date: Date): Shift[] => {
  const targetDate = new Date(date);
  targetDate.setHours(0, 0, 0, 0);
  const nextDay = new Date(targetDate);
  nextDay.setDate(nextDay.getDate() + 1);
  
  return shifts.filter(shift => {
    const shiftDate = new Date(shift.start);
    return shiftDate >= targetDate && shiftDate < nextDay;
  });
};

// Helper function to get currently active shifts
export const getActiveShifts = (shifts: Shift[]): Shift[] => {
  return shifts.filter(isShiftActive);
};

// Helper function to get shifts for today
export const getTodaysShifts = (shifts: Shift[]): Shift[] => {
  return getShiftsForDate(shifts, new Date());
};

// Helper function to get staff on duty count
export const getStaffOnDutyCount = (shifts: Shift[]): number => {
  return getActiveShifts(shifts).length;
};

// Helper function to get available staff count (total employees - on duty)
export const getAvailableStaffCount = (totalEmployees: number, shifts: Shift[]): number => {
  const onDuty = getStaffOnDutyCount(shifts);
  return Math.max(0, totalEmployees - onDuty);
};

export { baseShiftStorage as shiftStorage };
