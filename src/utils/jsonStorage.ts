// JSON Storage Utility for persistent data storage
import type { Employee, Shift } from '../components/ManageEmployees';

const STORAGE_KEYS = {
  EMPLOYEES: 'coffee_shop_employees',
  SHIFTS: 'coffee_shop_shifts',
} as const;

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

// Employee storage functions
export const employeeStorage = {
  // Load employees from localStorage
  load: (): Employee[] => {
    if (typeof window === 'undefined') return [];
    
    const stored = localStorage.getItem(STORAGE_KEYS.EMPLOYEES);
    if (stored) {
      return safeJsonParse(stored, []);
    }
    
    // If no stored data, return default employees
    return [
      {
        id: 'e1',
        firstName: 'Alice',
        lastName: 'Nguyen',
        email: 'alice@example.com',
        role: 'manager',
        onDuty: true,
        color: '#3B82F6'
      },
      {
        id: 'e2',
        firstName: 'Ben',
        lastName: 'Park',
        email: 'ben@example.com',
        role: 'barista',
        onDuty: true,
        color: '#10B981'
      },
      {
        id: 'e3',
        firstName: 'Cara',
        lastName: 'Diaz',
        email: 'cara@example.com',
        role: 'roaster',
        onDuty: false,
        color: '#8B5CF6'
      }
    ];
  },

  // Save employees to localStorage
  save: (employees: Employee[]): void => {
    if (typeof window === 'undefined') return;
    
    localStorage.setItem(STORAGE_KEYS.EMPLOYEES, safeJsonStringify(employees));
  },

  // Add a new employee
  add: (employee: Omit<Employee, 'id'>): Employee => {
    const employees = employeeStorage.load();
    const newEmployee: Employee = {
      ...employee,
      id: `e${Date.now()}`,
    };
    employees.push(newEmployee);
    employeeStorage.save(employees);
    return newEmployee;
  },

  // Update an existing employee
  update: (id: string, updates: Partial<Employee>): Employee => {
    const employees = employeeStorage.load();
    const index = employees.findIndex(emp => emp.id === id);
    if (index === -1) throw new Error('Employee not found');
    
    const updatedEmployee = { ...employees[index], ...updates };
    employees[index] = updatedEmployee;
    employeeStorage.save(employees);
    return updatedEmployee;
  },

  // Delete an employee
  delete: (id: string): void => {
    const employees = employeeStorage.load();
    const filteredEmployees = employees.filter(emp => emp.id !== id);
    employeeStorage.save(filteredEmployees);
  },

  // Find employee by ID
  findById: (id: string): Employee | undefined => {
    const employees = employeeStorage.load();
    return employees.find(emp => emp.id === id);
  }
};

// Shift storage functions
export const shiftStorage = {
  // Load shifts from localStorage
  load: (): Shift[] => {
    if (typeof window === 'undefined') return [];
    
    const stored = localStorage.getItem(STORAGE_KEYS.SHIFTS);
    return safeJsonParse(stored || '[]', []);
  },

  // Save shifts to localStorage
  save: (shifts: Shift[]): void => {
    if (typeof window === 'undefined') return;
    
    localStorage.setItem(STORAGE_KEYS.SHIFTS, safeJsonStringify(shifts));
  },

  // Add a new shift
  add: (shift: Omit<Shift, 'id'>): Shift => {
    const shifts = shiftStorage.load();
    const newShift: Shift = {
      ...shift,
      id: `shift-${Math.random().toString(36).substr(2, 9)}`,
    };
    shifts.push(newShift);
    shiftStorage.save(shifts);
    return newShift;
  },

  // Update an existing shift
  update: (id: string, updates: Partial<Shift>): Shift => {
    const shifts = shiftStorage.load();
    const index = shifts.findIndex(shift => shift.id === id);
    if (index === -1) throw new Error('Shift not found');
    
    const updatedShift = { ...shifts[index], ...updates };
    shifts[index] = updatedShift;
    shiftStorage.save(shifts);
    return updatedShift;
  },

  // Delete a shift
  delete: (id: string): void => {
    const shifts = shiftStorage.load();
    const filteredShifts = shifts.filter(shift => shift.id !== id);
    shiftStorage.save(filteredShifts);
  },

  // Find shift by ID
  findById: (id: string): Shift | undefined => {
    const shifts = shiftStorage.load();
    return shifts.find(shift => shift.id === id);
  },

  // Find shifts by employee ID
  findByEmployeeId: (employeeId: string): Shift[] => {
    const shifts = shiftStorage.load();
    return shifts.filter(shift => shift.employeeId === employeeId);
  }
};

// Export data for download (useful for backup)
export const exportData = () => {
  const employees = employeeStorage.load();
  const shifts = shiftStorage.load();
  
  const data: {
    employees: Employee[];
    shifts: Shift[];
    exportedAt: string;
    version: string;
  } = {
    employees,
    shifts,
    exportedAt: new Date().toISOString(),
    version: '1.0.0'
  };
  
  const blob = new Blob([safeJsonStringify(data)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `coffee-shop-data-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

// Import data from JSON file
export const importData = (file: File): Promise<void> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = safeJsonParse(e.target?.result as string, null) as any;
        if (!data || typeof data !== 'object') {
          throw new Error('Invalid data format');
        }
        
        if (data.employees && Array.isArray(data.employees)) {
          employeeStorage.save(data.employees);
        }
        
        if (data.shifts && Array.isArray(data.shifts)) {
          shiftStorage.save(data.shifts);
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

// Generic JSON storage utility
export const jsonStorage = {
  load: <T>(key: string, fallback: T): T => {
    if (typeof window === 'undefined') return fallback;
    
    const stored = localStorage.getItem(key);
    return stored ? safeJsonParse(stored, fallback) : fallback;
  },
  
  save: <T>(key: string, data: T): void => {
    if (typeof window === 'undefined') return;
    
    localStorage.setItem(key, safeJsonStringify(data));
  }
};
