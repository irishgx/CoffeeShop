import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Search, Clock, MapPin, CreditCard, Eye, History, User } from 'lucide-react';

interface Order {
  id: string;
  timestamp: string;
  customer: {
    email: string;
  };
  items: Array<{
    name: string;
    quantity: number;
    price: number;
  }>;
  orderType: 'pickup' | 'delivery';
  total: number;
  status: 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled';
}

const OrderTracking: React.FC = () => {
  const navigate = useNavigate();
  const { state: authState } = useAuth();
  const [orderId, setOrderId] = useState('');
  const [error, setError] = useState('');
  const [userOrders, setUserOrders] = useState<Order[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    if (authState.isAuthenticated && authState.user?.email) {
      loadUserOrders();
    }
  }, [authState.isAuthenticated, authState.user?.email]);

  const loadUserOrders = () => {
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const userOrders = orders.filter((order: Order) => 
      order.customer.email === authState.user?.email
    ).sort((a: Order, b: Order) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
    setUserOrders(userOrders);
  };

  const handleTrackOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!orderId.trim()) {
      setError('Please enter an order ID');
      return;
    }

    // Check if order exists
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const order = orders.find((o: any) => o.id === orderId.trim());
    
    if (order) {
      navigate(`/order/${order.id}`);
    } else {
      setError('Order not found. Please check your order ID and try again.');
    }
  };

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'text-blue-600 bg-blue-100';
      case 'preparing':
        return 'text-yellow-600 bg-yellow-100';
      case 'ready':
        return 'text-green-600 bg-green-100';
      case 'delivered':
        return 'text-green-600 bg-green-100';
      case 'cancelled':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Order Search */}
      <div className="bg-card rounded-lg shadow-sm border border-border p-6">
        <div className="text-center mb-6">
          <Clock className="h-12 w-12 text-primary mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-foreground mb-2">Track Your Order</h2>
          <p className="text-muted-foreground">
            Enter your order ID to check the status and details
          </p>
        </div>

        <form onSubmit={handleTrackOrder} className="space-y-4">
          <div>
            <label htmlFor="orderId" className="block text-sm font-medium text-foreground mb-2">
              Order ID
            </label>
            <div className="relative">
              <input
                type="text"
                id="orderId"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                placeholder="e.g., ORD-1234567890"
                className="w-full px-4 py-3 pl-10 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              />
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            </div>
          </div>

          {error && (
            <div className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-lg p-3">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-primary text-primary-foreground py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors flex items-center justify-center"
          >
            <Eye className="h-4 w-4 mr-2" />
            Track Order
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-border">
          <p className="text-sm text-muted-foreground text-center">
            Don't have an order ID?{' '}
            <button
              onClick={() => navigate('/menu')}
              className="text-primary hover:text-primary/80 font-medium"
            >
              Browse our menu
            </button>
          </p>
        </div>
      </div>

      {/* Order History */}
      {authState.isAuthenticated && userOrders.length > 0 && (
        <div className="bg-card rounded-lg shadow-sm border border-border p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <History className="h-6 w-6 text-primary mr-3" />
              <h3 className="text-xl font-semibold text-foreground">Your Order History</h3>
            </div>
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="text-sm text-primary hover:text-primary/80 font-medium"
            >
              {showHistory ? 'Hide' : 'Show'} History
            </button>
          </div>

          {showHistory && (
            <div className="space-y-4">
              {userOrders.map((order) => (
                <div key={order.id} className="border border-border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-3">
                      <h4 className="font-medium text-foreground">Order {order.id}</h4>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </span>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-foreground">${order.total.toFixed(2)}</p>
                      <p className="text-sm text-muted-foreground">{formatDate(order.timestamp)}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-muted-foreground">
                      <p>{order.items.length} item{order.items.length !== 1 ? 's' : ''}: {order.items.map(item => item.name).join(', ')}</p>
                      <p className="flex items-center mt-1">
                        <MapPin className="h-3 w-3 mr-1" />
                        {order.orderType === 'pickup' ? 'Pickup' : 'Delivery'}
                      </p>
                    </div>
                    <button
                      onClick={() => navigate(`/order/${order.id}`)}
                      className="text-primary hover:text-primary/80 text-sm font-medium flex items-center"
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      View Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* No Orders Message */}
      {authState.isAuthenticated && userOrders.length === 0 && (
        <div className="bg-card rounded-lg shadow-sm border border-border p-6 text-center">
          <User className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">No Orders Yet</h3>
          <p className="text-muted-foreground mb-4">
            You haven't placed any orders yet. Start by browsing our menu!
          </p>
          <button
            onClick={() => navigate('/menu')}
            className="bg-primary text-primary-foreground px-6 py-2 rounded-lg font-semibold hover:bg-primary/90 transition-colors"
          >
            Browse Menu
          </button>
        </div>
      )}
    </div>
  );
};

export default OrderTracking;
