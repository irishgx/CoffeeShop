import { useState, useMemo, Fragment, useContext } from 'react';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, User, Pencil, Trash, Calendar, Users, Database, Key, UserPlus } from 'lucide-react';
import { Transition, Dialog } from '@headlessui/react';
import { EmployeeSchedule } from './schedule/EmployeeSchedule';
import { DataManagement } from './DataManagement';
import { employeeStorage } from '../utils/jsonStorage';
import { AuthContext } from '../context/AuthContext.def';

// Types
export type Employee = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'owner' | 'manager' | 'barista' | 'roaster';
  onDuty: boolean;
  color: string;
};

export type Shift = {
  id: string;
  employeeId: string;
  title: string;
  start: string;
  end: string;
  allDay: boolean;
  color?: string;
  type: 'shift';
};

// API for employee management using JSON storage
const api = {
  listEmployees: async (q?: string): Promise<Employee[]> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 350));
    
    const employees = employeeStorage.load();
    if (!q) return employees;
    
    const searchTerm = q.toLowerCase();
    return employees.filter(
      (e) =>
        e.firstName.toLowerCase().includes(searchTerm) ||
        e.lastName.toLowerCase().includes(searchTerm) ||
        e.email.toLowerCase().includes(searchTerm)
    );
  },

  createEmployee: async (data: Omit<Employee, 'id'>): Promise<Employee> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));
    return employeeStorage.add(data);
  },

  updateEmployee: async (id: string, data: Partial<Employee>): Promise<Employee> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));
    return employeeStorage.update(id, data);
  },

  deleteEmployee: async (id: string): Promise<void> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));
    employeeStorage.delete(id);
  },
};

// Form validation schema
const employeeSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email address'),
  role: z.enum(['owner', 'manager', 'barista', 'roaster']),
  onDuty: z.boolean(),
  color: z.string().min(1, 'Color is required').default('#FF6B35'),
  password: z.string().optional(),
  confirmPassword: z.string().optional(),
}).refine((data) => {
  // Only validate password if it's provided
  if (data.password && data.password.length > 0) {
    return data.password.length >= 8;
  }
  return true;
}, {
  message: "Password must be at least 8 characters",
  path: ["password"]
}).refine((data) => {
  // Only validate password match if both are provided
  if (data.password && data.confirmPassword) {
    return data.password === data.confirmPassword;
  }
  return true;
}, {
  message: "Passwords don't match",
  path: ["confirmPassword"]
});

type EmployeeFormData = z.infer<typeof employeeSchema>;

// Employee form component
const EmployeeForm = ({
  employee,
  onSave,
  onCancel,
  saving,
}: {
  employee?: Employee;
  onSave: (data: EmployeeFormData) => void;
  onCancel: () => void;
  saving: boolean;
}) => {
  const { createEmployeeAccount } = useContext(AuthContext)!;
  const [accountError, setAccountError] = useState<string>('');
  const [accountSuccess, setAccountSuccess] = useState<string>('');
  
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<EmployeeFormData>({
    resolver: zodResolver(employeeSchema),
    defaultValues: employee ? {
      firstName: employee.firstName,
      lastName: employee.lastName,
      email: employee.email,
      role: employee.role,
      onDuty: employee.onDuty,
      color: employee.color,
      password: '',
      confirmPassword: '',
    } : {
      firstName: '',
      lastName: '',
      email: '',
      role: 'roaster',
      onDuty: false,
      color: '#FF6B35',
      password: '',
      confirmPassword: '',
    },
  });

  // Always create account for new employees
  const createAccount = !employee;

  return (
    <form onSubmit={handleSubmit(onSave)} className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-gray-700">First Name</label>
          <input
            {...register('firstName')}
            className="mt-1 block w-full rounded-md border-input bg-background text-foreground shadow-sm focus:border-ring focus:ring-ring text-sm"
          />
          {errors.firstName && <p className="mt-1 text-xs text-red-600">{errors.firstName.message}</p>}
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700">Last Name</label>
          <input
            {...register('lastName')}
            className="mt-1 block w-full rounded-md border-input bg-background text-foreground shadow-sm focus:border-ring focus:ring-ring text-sm"
          />
          {errors.lastName && <p className="mt-1 text-xs text-red-600">{errors.lastName.message}</p>}
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-700">Email</label>
        <input
          type="email"
          {...register('email')}
          className="mt-1 block w-full rounded-md border-input bg-background text-foreground shadow-sm focus:border-ring focus:ring-ring text-sm"
        />
        {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-700">Role</label>
        <select
          {...register('role')}
          className="mt-1 block w-full rounded-md border-input bg-background text-foreground shadow-sm focus:border-ring focus:ring-ring text-sm"
        >
          <option value="roaster">Roaster</option>
          <option value="barista">Barista</option>
          <option value="manager">Manager</option>
          <option value="owner">Owner</option>
        </select>
        {errors.role && <p className="mt-1 text-xs text-red-600">{errors.role.message}</p>}
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-700 mb-2">Employee Color</label>
        <div className="flex items-center space-x-2">
          <input
            type="color"
            {...register('color')}
            className="h-10 w-16 rounded-lg border border-gray-300 cursor-pointer"
          />
          <div className="flex flex-wrap gap-1">
            {[
              { name: 'Primary Orange', value: '#FF6B35' },
              { name: 'Blue', value: '#3B82F6' },
              { name: 'Green', value: '#10B981' },
              { name: 'Purple', value: '#8B5CF6' },
              { name: 'Pink', value: '#EC4899' },
              { name: 'Red', value: '#EF4444' },
              { name: 'Yellow', value: '#F59E0B' },
              { name: 'Indigo', value: '#6366F1' },
            ].map((color) => (
              <button
                key={color.value}
                type="button"
                onClick={() => {
                  const colorInput = document.querySelector('input[name="color"]') as HTMLInputElement;
                  if (colorInput) colorInput.value = color.value;
                }}
                className="w-8 h-8 rounded-lg border-2 border-gray-300 hover:border-gray-400 transition-colors"
                style={{ backgroundColor: color.value }}
                title={color.name}
              />
            ))}
          </div>
        </div>
        {errors.color && <p className="mt-1 text-sm text-red-600">{errors.color.message}</p>}
      </div>

      <div className="flex items-center">
        <input
          type="checkbox"
          {...register('onDuty')}
          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
        />
        <label className="ml-2 block text-xs text-gray-700">Currently on duty</label>
      </div>

      {!employee && (
        <>
          <div className="border-t border-gray-200 pt-3">
            <div className="flex items-center mb-2">
              <UserPlus className="h-4 w-4 text-primary mr-2" />
              <h3 className="text-sm font-medium text-gray-900">Login Account Setup</h3>
            </div>
            
            <div className="space-y-3 bg-blue-50 p-3 rounded border border-blue-200">
              <div className="flex items-start">
                <Key className="h-4 w-4 text-blue-500 mr-2 mt-0.5" />
                <p className="text-xs text-blue-700">
                  <strong>Required:</strong> All employees need login accounts to access their dashboard and view their schedules.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-gray-700">Password</label>
                  <input
                    type="password"
                    {...register('password')}
                    className="mt-1 block w-full rounded-md border-input bg-background text-foreground shadow-sm focus:border-ring focus:ring-ring text-sm"
                    placeholder="Enter password (min 8 characters)"
                  />
                  {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700">Confirm Password</label>
                  <input
                    type="password"
                    {...register('confirmPassword')}
                    className="mt-1 block w-full rounded-md border-input bg-background text-foreground shadow-sm focus:border-ring focus:ring-ring text-sm"
                    placeholder="Confirm password"
                  />
                  {errors.confirmPassword && <p className="mt-1 text-xs text-red-600">{errors.confirmPassword.message}</p>}
                </div>
              </div>

              <div className="bg-green-50 p-2 rounded border border-green-200">
                <p className="text-xs text-green-700">
                  <strong>Login Instructions:</strong> Employee will log in using their email and password, then be redirected to their dashboard.
                </p>
              </div>
            </div>
          </div>
        </>
      )}

      {employee && (
        <>
          <div className="border-t border-gray-200 pt-3">
            <div className="flex items-center mb-2">
              <Key className="h-4 w-4 text-amber-500 mr-2" />
              <h3 className="text-sm font-medium text-gray-900">Password Change (Optional)</h3>
            </div>
            
            <div className="space-y-3 bg-amber-50 p-3 rounded border border-amber-200">
              <p className="text-xs text-amber-700">
                Leave password fields empty to keep current password unchanged.
              </p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-gray-700">New Password</label>
                  <input
                    type="password"
                    {...register('password')}
                    className="mt-1 block w-full rounded-md border-input bg-background text-foreground shadow-sm focus:border-ring focus:ring-ring text-sm"
                    placeholder="Enter new password"
                  />
                  {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700">Confirm Password</label>
                  <input
                    type="password"
                    {...register('confirmPassword')}
                    className="mt-1 block w-full rounded-md border-input bg-background text-foreground shadow-sm focus:border-ring focus:ring-ring text-sm"
                    placeholder="Confirm new password"
                  />
                  {errors.confirmPassword && <p className="mt-1 text-xs text-red-600">{errors.confirmPassword.message}</p>}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      <div className="flex justify-end space-x-3 pt-3">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground shadow-sm hover:bg-muted focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex justify-center rounded-md border border-transparent bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:opacity-50"
        >
          {saving ? 'Saving...' : employee ? 'Update' : 'Create'}
        </button>
      </div>
    </form>
  );
};

// Main ManageEmployees component
const ManageEmployees = () => {
  const queryClient = useQueryClient();
  const { createEmployeeAccount, changePassword } = useContext(AuthContext)!;
  const [search, setSearch] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [editing, setEditing] = useState<Employee | undefined>(undefined);
  const [accountError, setAccountError] = useState<string>('');
  const [accountSuccess, setAccountSuccess] = useState<string>('');
  // Remove tab state since tabs are now in company dashboard
  // const [activeTab, setActiveTab] = useState<'employees' | 'shifts' | 'data'>('employees');

  // Query for employees
  const { data: employees = [], isLoading, isError } = useQuery<Employee[]>({
    queryKey: ['employees'],
    queryFn: () => api.listEmployees(''),
    placeholderData: (previousData) => previousData ?? [],
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: api.createEmployee,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      setIsOpen(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Employee> }) =>
      api.updateEmployee(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      setIsOpen(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: api.deleteEmployee,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
    },
  });

  // Filtered employees based on search
  const filteredEmployees = useMemo(() => {
    if (!search) return employees;
    const searchTerm = search.toLowerCase();
    return employees.filter(
      (e) =>
        e.firstName.toLowerCase().includes(searchTerm) ||
        e.lastName.toLowerCase().includes(searchTerm) ||
        e.email.toLowerCase().includes(searchTerm)
    );
  }, [employees, search]);

  // Event handlers
  const openAdd = () => {
    setEditing(undefined);
    setIsOpen(true);
  };

  const openEdit = (employee: Employee) => {
    setEditing(employee);
    setIsOpen(true);
  };

  const closeModal = () => {
    setIsOpen(false);
    setEditing(undefined);
  };

  const handleSave = async (data: EmployeeFormData) => {
    setAccountError('');
    setAccountSuccess('');
    
    if (editing) {
      try {
        // If password is provided, update the auth account
        if (data.password && data.password.length > 0) {
          await changePassword(data.password, data.password);
        }
        
        // Update the employee record (exclude password fields)
        const { password, confirmPassword, ...employeeData } = data;
        updateMutation.mutate({ id: editing.id, data: employeeData });
        
        // Show success message
        if (data.password && data.password.length > 0) {
          setAccountSuccess(`Employee updated successfully! Password has been changed for ${data.firstName} ${data.lastName}.`);
        } else {
          setAccountSuccess(`Employee updated successfully! ${data.firstName} ${data.lastName}'s information has been updated.`);
        }
      } catch (error) {
        setAccountError((error as Error).message);
        console.error('Employee update failed:', error);
      }
    } else {
      try {
        // Always create auth account for new employees
        await createEmployeeAccount(
          data.email,
          data.password,
          data.role,
          data.firstName,
          data.lastName
        );
        
        // Then create the employee record
        createMutation.mutate(data);
        
        // Show success message
        setAccountSuccess(`Employee account created successfully! ${data.firstName} ${data.lastName} can now log in with their email and password.`);
      } catch (error) {
        setAccountError((error as Error).message);
        console.error('Account creation failed:', error);
      }
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this employee?')) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Manage Employees</h2>
            <p className="text-muted-foreground">Manage your team members, schedules, and roles</p>
          </div>
          <div>
            <button
              onClick={openAdd}
              className="group inline-flex items-center justify-center px-5 py-2.5 rounded-lg text-sm font-semibold text-primary-foreground bg-primary hover:bg-primary/90 active:bg-primary/95 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-all duration-200 shadow-md"
            >
              <Plus className="h-5 w-5 mr-2 text-primary-foreground transition-transform duration-300 ease-in-out group-hover:scale-110 group-hover:translate-y-[-1px] group-hover:text-amber-300" />
              <span>Add Employee</span>
            </button>
          </div>
        </div>

        {/* Employees Content */}
        <div className="mt-8 flex flex-col">
          <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
            <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
              <div className="overflow-hidden shadow-md ring-1 ring-black ring-opacity-5 md:rounded-lg">
                <div className="border-b border-border bg-card px-4 py-5 sm:px-6">
                  <div className="flex items-center justify-between">
                    <div className="relative flex-1">
                      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                        <User className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <input
                        type="text"
                        className="block w-full rounded-md border-input pl-10 bg-background text-foreground shadow-sm focus:border-ring focus:ring-ring sm:text-sm"
                        placeholder="Search employees..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {isLoading ? (
                  <div className="flex justify-center p-8">
                    <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                  </div>
                ) : isError ? (
                  <div className="p-4 text-center text-red-600">
                    Error loading employees. Please try again.
                  </div>
                ) : filteredEmployees.length === 0 ? (
                  <div className="p-4 text-center text-muted-foreground">
                    {search ? 'No employees match your search.' : 'No employees found.'}
                  </div>
                ) : (
                  <div className="overflow-hidden">
                    <table className="min-w-full divide-y divide-border">
                      <thead className="bg-muted">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                            Name
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                            Email
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                            Role
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                            Color
                          </th>
                          <th className="relative px-6 py-3">
                            <span className="sr-only">Actions</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-card divide-y divide-border">
                        {filteredEmployees.map((employee) => (
                          <tr key={employee.id}>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <div className="h-10 w-10 flex-shrink-0">
                                  <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                                    <User className="h-6 w-6 text-gray-600" />
                                  </div>
                                </div>
                                <div className="ml-4">
                                  <div className="text-sm font-medium text-card-foreground">
                                    {employee.firstName} {employee.lastName}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                              {employee.email}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                                {employee.role}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span
                                className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                  employee.onDuty
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-red-100 text-red-800'
                                }`}
                              >
                                {employee.onDuty ? 'On Duty' : 'Off Duty'}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <div
                                  className="h-6 w-6 rounded-full border-2 border-border"
                                  style={{ backgroundColor: employee.color }}
                                />
                                <span className="ml-2 text-sm text-muted-foreground">
                                  {employee.color}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                              <div className="flex space-x-2">
                                <button
                                  onClick={() => openEdit(employee)}
                                  className="text-blue-600 hover:text-blue-900"
                                >
                                  <Pencil className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => handleDelete(employee.id)}
                                  className="text-red-600 hover:text-red-900"
                                >
                                  <Trash className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add/Edit Employee Modal */}
      <Transition.Root show={isOpen} as={Fragment}>
        <Dialog as="div" className="relative z-10" onClose={closeModal}>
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
                <Dialog.Panel className="relative transform overflow-hidden rounded-lg bg-card px-4 pb-4 pt-5 text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-2xl sm:max-h-[90vh] sm:overflow-y-auto sm:p-6">
                  <div>
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                      <User className="h-6 w-6 text-primary" />
                    </div>
                    <div className="mt-3 text-center sm:mt-5">
                      <Dialog.Title as="h3" className="text-base font-semibold leading-6 text-card-foreground">
                        {editing ? 'Edit Employee' : 'Add New Employee'}
                      </Dialog.Title>
                      <div className="mt-2">
                        <p className="text-sm text-muted-foreground">
                          {editing ? 'Update employee information' : 'Add a new team member to your roster'}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-5 sm:mt-6">
                    {accountError && (
                      <div className="mb-4 rounded-md bg-destructive/10 p-3">
                        <p className="text-sm font-medium text-destructive">{accountError}</p>
                      </div>
                    )}
                    {accountSuccess && (
                      <div className="mb-4 rounded-md bg-green-50 border border-green-200 p-3">
                        <p className="text-sm font-medium text-green-800">{accountSuccess}</p>
                      </div>
                    )}
                    <EmployeeForm
                      employee={editing}
                      onSave={handleSave}
                      onCancel={closeModal}
                      saving={createMutation.isPending || updateMutation.isPending}
                    />
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition.Root>
    </>
  );
};

export default ManageEmployees;