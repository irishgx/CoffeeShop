
// src/pages/EmployeeDashboard.tsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { Calendar, Clock } from 'lucide-react';
import { EmployeeSchedule } from '../components/schedule/EmployeeSchedule';
import { employeeStorage } from '../utils/jsonStorage';
import type { Employee } from '../components/ManageEmployees';

const EmployeeDashboard: React.FC = () => {
  const { state } = useAuth();
  const [activeTab, setActiveTab] = useState<'schedule' | 'events'>('schedule');
  const [employees, setEmployees] = useState<Employee[]>([]);

  // Load employees on component mount
  useEffect(() => {
    const loadEmployees = () => {
      try {
        const storedEmployees = employeeStorage.load();
        setEmployees(storedEmployees);
      } catch (error) {
        console.error('Failed to load employees:', error);
      }
    };

    loadEmployees();
  }, []);

  const username = state?.user?.username ?? state?.user?.email ?? 'Employee';

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Employee Dashboard</h1>
          <p className="mt-1 text-muted-foreground">
            Welcome back, <span className="font-medium text-card-foreground">{username}</span>. Here's your schedule and upcoming events.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="mb-8">
          <div className="border-b border-border">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('schedule')}
                className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                  activeTab === 'schedule'
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  My Schedule
                </div>
              </button>
              <button
                onClick={() => setActiveTab('events')}
                className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                  activeTab === 'events'
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Events
                </div>
              </button>
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'schedule' && (
          <div className="space-y-6">
            <div className="bg-card p-6 rounded-lg shadow-lg">
              <h2 className="text-xl font-semibold text-card-foreground mb-4">My Shift Schedule</h2>
              <p className="text-muted-foreground mb-6">View and manage your upcoming shifts</p>
              <EmployeeSchedule employees={employees} />
            </div>
          </div>
        )}

        {activeTab === 'events' && (
          <div className="space-y-6">
            <div className="bg-card p-6 rounded-lg shadow-lg">
              <h2 className="text-xl font-semibold text-card-foreground mb-4">Upcoming Events</h2>
              <p className="text-muted-foreground mb-6">Events you're assigned to work</p>
              <div className="text-center py-12">
                <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">No events assigned</h3>
                <p className="text-muted-foreground">Check back later for upcoming events</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployeeDashboard;
