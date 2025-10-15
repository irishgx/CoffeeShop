import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { Link } from 'react-router-dom';
import OrderTracking from '../components/OrderTracking';
import { Clock, LogIn } from 'lucide-react';

const TrackOrder: React.FC = () => {
  const { state: authState } = useAuth();

  if (!authState.isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex justify-center">
            <div className="max-w-md mx-auto bg-card rounded-lg shadow-sm border border-border p-8 text-center">
              <LogIn className="h-16 w-16 text-primary mx-auto mb-6" />
              <h2 className="text-2xl font-semibold text-foreground mb-4">Sign In Required</h2>
              <p className="text-muted-foreground mb-6">
                You need to be signed in to track your orders and view your order history.
              </p>
              <div className="space-y-3">
                <Link
                  to="/login"
                  className="w-full bg-primary text-primary-foreground py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors inline-block"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="w-full border border-border text-foreground py-3 rounded-lg font-semibold hover:bg-muted transition-colors inline-block"
                >
                  Create Account
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-center">
          <OrderTracking />
        </div>
      </div>
    </div>
  );
};

export default TrackOrder;
