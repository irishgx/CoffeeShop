// src/components/UnifiedUserManagement.tsx
import React, { useState, useEffect, useMemo } from 'react';
import { Search, UserIcon, Mail, Shield, Edit, Save, X, UserPlus, Users, Filter, Plus, Trash2, Eye, Calendar, DollarSign } from 'lucide-react';
import { userStorage } from '../utils/userStorage';
import { customerStorage } from '../utils/customerStorage';
import type { User, UserRole } from '../context/AuthContext.def';
import type { Customer } from '../types';
import { format } from 'date-fns';

interface StoredUser extends User {
  password?: string;
  createdAt: string;
  updatedAt: string;
}

type ViewMode = 'all' | 'customers' | 'staff' | 'employees';
type SortField = 'name' | 'email' | 'role' | 'createdAt' | 'totalSpent';
type SortOrder = 'asc' | 'desc';

const UnifiedUserManagement: React.FC = () => {
  const [users, setUsers] = useState<StoredUser[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('all');
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [editingUser, setEditingUser] = useState<StoredUser | null>(null);
  const [editForm, setEditForm] = useState<Partial<StoredUser>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Load data on component mount
  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    try {
      const allUsers = userStorage.getAll();
      const allCustomers = customerStorage.load();
      setUsers(allUsers);
      setCustomers(allCustomers);
    } catch (error) {
      console.error('Failed to load data:', error);
      setMessage({ type: 'error', text: 'Failed to load user data' });
    }
  };

  // Combine users and customers into a unified data structure
  const allPeople = useMemo(() => {
    const combined = [
      ...users.map(user => ({
        id: user.id,
        type: 'user' as const,
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email,
        role: user.role,
        phoneNumber: user.phoneNumber,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        totalSpent: 0,
        totalOrders: 0,
        status: 'active' as const,
        username: user.username
      })),
      ...customers.map(customer => ({
        id: customer.id,
        type: 'customer' as const,
        firstName: customer.firstName,
        lastName: customer.lastName,
        email: customer.email,
        role: 'customer' as UserRole,
        phoneNumber: customer.phoneNumber,
        createdAt: customer.registrationDate,
        updatedAt: customer.registrationDate,
        totalSpent: customer.totalSpent,
        totalOrders: customer.totalOrders,
        status: customer.status,
        username: customer.email.split('@')[0]
      }))
    ];

    return combined;
  }, [users, customers]);

  // Filter and sort data
  const filteredAndSortedPeople = useMemo(() => {
    let filtered = allPeople;

    // Filter by search term
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(person =>
        person.firstName.toLowerCase().includes(search) ||
        person.lastName.toLowerCase().includes(search) ||
        person.email.toLowerCase().includes(search) ||
        person.username.toLowerCase().includes(search) ||
        person.role.toLowerCase().includes(search)
      );
    }

    // Filter by view mode
    switch (viewMode) {
      case 'customers':
        filtered = filtered.filter(person => person.role === 'customer');
        break;
      case 'staff':
        filtered = filtered.filter(person => 
          ['employee', 'barista', 'roaster', 'manager', 'owner'].includes(person.role)
        );
        break;
      case 'employees':
        filtered = filtered.filter(person => 
          ['employee', 'barista', 'roaster', 'manager'].includes(person.role)
        );
        break;
      // 'all' shows everyone
    }

    // Sort data
    filtered.sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortField) {
        case 'name':
          aValue = `${a.firstName} ${a.lastName}`.toLowerCase();
          bValue = `${b.firstName} ${b.lastName}`.toLowerCase();
          break;
        case 'email':
          aValue = a.email.toLowerCase();
          bValue = b.email.toLowerCase();
          break;
        case 'role':
          aValue = a.role.toLowerCase();
          bValue = b.role.toLowerCase();
          break;
        case 'createdAt':
          aValue = new Date(a.createdAt).getTime();
          bValue = new Date(b.createdAt).getTime();
          break;
        case 'totalSpent':
          aValue = a.totalSpent || 0;
          bValue = b.totalSpent || 0;
          break;
        default:
          return 0;
      }

      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [allPeople, searchTerm, viewMode, sortField, sortOrder]);

  const handleEditUser = (user: StoredUser) => {
    setEditingUser(user);
    setEditForm({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      phoneNumber: user.phoneNumber
    });
  };

  const handleSaveEdit = async () => {
    if (!editingUser) return;

    setIsLoading(true);
    try {
      // Check if email is being changed and if it already exists
      if (editForm.email && editForm.email !== editingUser.email) {
        const existingUser = userStorage.findByEmail(editForm.email);
        if (existingUser && existingUser.id !== editingUser.id) {
          setMessage({ type: 'error', text: 'Email already exists' });
          setIsLoading(false);
          return;
        }
      }

      // Update user
      const updatedUser = userStorage.update(editingUser.id, editForm);
      
      // Update local state
      setUsers(users.map(user => 
        user.id === editingUser.id ? updatedUser : user
      ));

      setMessage({ type: 'success', text: 'User updated successfully' });
      setEditingUser(null);
      setEditForm({});
    } catch (error) {
      console.error('Failed to update user:', error);
      setMessage({ type: 'error', text: 'Failed to update user' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingUser(null);
    setEditForm({});
  };

  const handleRoleChange = (role: UserRole) => {
    setEditForm(prev => ({ ...prev, role }));
  };

  const getRoleColor = (role: UserRole) => {
    const colors = {
      owner: 'bg-red-100 text-red-800',
      manager: 'bg-blue-100 text-blue-800',
      barista: 'bg-green-100 text-green-800',
      roaster: 'bg-purple-100 text-purple-800',
      employee: 'bg-yellow-100 text-yellow-800',
      customer: 'bg-gray-100 text-gray-800',
      guest: 'bg-slate-100 text-slate-800'
    };
    return colors[role] || colors.customer;
  };

  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case 'owner': return '👑';
      case 'manager': return '👔';
      case 'barista': return '☕';
      case 'roaster': return '🔥';
      case 'employee': return '👷';
      case 'customer': return '🛒';
      case 'guest': return '👤';
      default: return '👤';
    }
  };

  const getViewModeStats = () => {
    const stats = {
      all: allPeople.length,
      customers: allPeople.filter(p => p.role === 'customer').length,
      staff: allPeople.filter(p => ['employee', 'barista', 'roaster', 'manager', 'owner'].includes(p.role)).length,
      employees: allPeople.filter(p => ['employee', 'barista', 'roaster', 'manager'].includes(p.role)).length
    };
    return stats;
  };

  const stats = getViewModeStats();

  return (
    <div className="space-y-6">
      <div className="bg-card p-6 rounded-lg shadow-md">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-card-foreground flex items-center gap-2">
              <Users className="h-6 w-6" />
              User Management
            </h2>
            <p className="text-muted-foreground mt-1">
              Manage all users, customers, and staff in one unified interface.
            </p>
          </div>
        </div>

        {/* View Mode Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {[
            { key: 'all', label: 'All Users', count: stats.all },
            { key: 'customers', label: 'Customers', count: stats.customers },
            { key: 'staff', label: 'Staff', count: stats.staff },
            { key: 'employees', label: 'Employees', count: stats.employees }
          ].map(({ key, label, count }) => (
            <button
              key={key}
              onClick={() => setViewMode(key as ViewMode)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                viewMode === key
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {label} ({count})
            </button>
          ))}
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <input
              type="text"
              placeholder="Search by name, email, or role..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-muted-foreground/50 rounded-lg focus:ring-2 focus:ring-ring focus:border-ring bg-background text-foreground"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={sortField}
              onChange={(e) => setSortField(e.target.value as SortField)}
              className="px-3 py-2 border border-muted-foreground/50 rounded-lg bg-background text-foreground"
            >
              <option value="name">Sort by Name</option>
              <option value="email">Sort by Email</option>
              <option value="role">Sort by Role</option>
              <option value="createdAt">Sort by Date</option>
              <option value="totalSpent">Sort by Spending</option>
            </select>
            <button
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              className="px-3 py-2 border border-muted-foreground/50 rounded-lg bg-background text-foreground hover:bg-muted"
            >
              {sortOrder === 'asc' ? '↑' : '↓'}
            </button>
          </div>
        </div>

        {/* Message */}
        {message && (
          <div className={`mb-4 p-3 rounded-lg ${
            message.type === 'success' 
              ? 'bg-green-100 text-green-800 border border-green-200' 
              : 'bg-red-100 text-red-800 border border-red-200'
          }`}>
            {message.text}
          </div>
        )}

        {/* People Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-muted-foreground/20">
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Person</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Email</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Role</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Phone</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Spending</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Joined</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAndSortedPeople.map((person) => (
                <tr key={person.id} className="border-b border-muted-foreground/10 hover:bg-muted/50">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <UserIcon className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <div className="font-medium text-card-foreground">
                          {person.firstName} {person.lastName}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          @{person.username}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{person.email}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    {editingUser?.id === person.id && person.type === 'user' ? (
                      <select
                        value={editForm.role || person.role}
                        onChange={(e) => handleRoleChange(e.target.value as UserRole)}
                        className="px-2 py-1 border border-muted-foreground/50 rounded text-sm bg-background text-foreground"
                      >
                        <option value="customer">Customer</option>
                        <option value="employee">Employee</option>
                        <option value="barista">Barista</option>
                        <option value="roaster">Roaster</option>
                        <option value="manager">Manager</option>
                        <option value="owner">Owner</option>
                      </select>
                    ) : (
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getRoleColor(person.role)}`}>
                        <span>{getRoleIcon(person.role)}</span>
                        {person.role.charAt(0).toUpperCase() + person.role.slice(1)}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    {editingUser?.id === person.id && person.type === 'user' ? (
                      <input
                        type="tel"
                        value={editForm.phoneNumber || ''}
                        onChange={(e) => setEditForm(prev => ({ ...prev, phoneNumber: e.target.value }))}
                        className="px-2 py-1 border border-muted-foreground/50 rounded text-sm bg-background text-foreground w-32"
                        placeholder="Phone number"
                      />
                    ) : (
                      <span className="text-sm text-muted-foreground">
                        {person.phoneNumber || 'Not provided'}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1">
                      <DollarSign className="h-3 w-3 text-muted-foreground" />
                      <span className="text-sm">
                        ${person.totalSpent?.toFixed(2) || '0.00'}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-sm text-muted-foreground">
                      {format(new Date(person.createdAt), 'MMM dd, yyyy')}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {person.type === 'user' ? (
                      editingUser?.id === person.id ? (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={handleSaveEdit}
                            disabled={isLoading}
                            className="p-1 text-green-600 hover:text-green-700 disabled:opacity-50"
                            title="Save changes"
                          >
                            <Save className="h-4 w-4" />
                          </button>
                          <button
                            onClick={handleCancelEdit}
                            disabled={isLoading}
                            className="p-1 text-red-600 hover:text-red-700 disabled:opacity-50"
                            title="Cancel"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleEditUser(person as StoredUser)}
                          className="p-1 text-blue-600 hover:text-blue-700"
                          title="Edit user"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                      )
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {/* TODO: View customer details */}}
                          className="p-1 text-muted-foreground hover:text-foreground"
                          title="View details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => {/* TODO: Convert to user account */}}
                          className="p-1 text-green-600 hover:text-green-700"
                          title="Convert to user account"
                        >
                          <UserPlus className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredAndSortedPeople.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <UserIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No {viewMode === 'all' ? 'people' : viewMode} found matching your search.</p>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="bg-card p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold text-card-foreground mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 border border-muted-foreground/20 rounded-lg">
            <div className="flex items-center gap-3 mb-2">
              <UserPlus className="h-5 w-5 text-blue-600" />
              <span className="font-medium">Create Employee</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Create new employee accounts with specific roles
            </p>
          </div>
          <div className="p-4 border border-muted-foreground/20 rounded-lg">
            <div className="flex items-center gap-3 mb-2">
              <Shield className="h-5 w-5 text-green-600" />
              <span className="font-medium">Role Management</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Convert customers to employees or change user roles
            </p>
          </div>
          <div className="p-4 border border-muted-foreground/20 rounded-lg">
            <div className="flex items-center gap-3 mb-2">
              <Users className="h-5 w-5 text-purple-600" />
              <span className="font-medium">Unified View</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Manage all users, customers, and staff in one place
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UnifiedUserManagement;
