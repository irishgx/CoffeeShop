import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { CheckCircle, ArrowLeft, Download, Mail, Clock, MapPin, CreditCard } from 'lucide-react';

interface Order {
  id: string;
  timestamp: string;
  customer: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
  };
  items: Array<{
    name: string;
    quantity: number;
    price: number;
  }>;
  orderType: 'pickup' | 'delivery';
  subtotal: number;
  tax: number;
  delivery: number;
  total: number;
  status: string;
  paymentMethod: string;
}

const OrderConfirmation: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (orderId) {
      // Load order from localStorage
      const orders = JSON.parse(localStorage.getItem('orders') || '[]');
      const foundOrder = orders.find((o: Order) => o.id === orderId);
      
      if (foundOrder) {
        setOrder(foundOrder);
        // Track successful order confirmation view
        if (typeof window !== 'undefined' && window.analytics) {
          window.analytics.track('order_confirmation_viewed', { orderId });
        }
      } else {
        // Order not found, redirect to menu
        navigate('/menu');
      }
    }
    setLoading(false);
  }, [orderId, navigate]);

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getEstimatedTime = () => {
    if (!order) return '';
    const baseTime = order.orderType === 'pickup' ? 15 : 30;
    const date = new Date(order.timestamp);
    const estimatedTime = new Date(date.getTime() + baseTime * 60000);
    return estimatedTime.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  const handleEmailReceipt = () => {
    // In a real app, this would trigger an email
    alert('Receipt will be emailed to ' + order?.customer.email);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-4">Order Not Found</h1>
          <p className="text-muted-foreground mb-6">The order you're looking for doesn't exist.</p>
          <Link to="/menu" className="bg-primary text-primary-foreground px-6 py-2 rounded-lg font-semibold hover:bg-primary/90 transition-colors">
            Back to Menu
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Success Header */}
        <div className="text-center mb-8">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-foreground mb-2">Order Confirmed!</h1>
          <p className="text-muted-foreground text-lg">
            Your order <span className="font-semibold text-primary">#{order.id}</span> has been placed successfully.
          </p>
        </div>

        {/* Order Summary Card */}
        <div className="bg-card rounded-lg shadow-sm border border-border p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Order Details */}
            <div>
              <h2 className="text-xl font-semibold text-foreground mb-4">Order Details</h2>
              <div className="space-y-3">
                <div className="flex items-center">
                  <Clock className="h-4 w-4 text-muted-foreground mr-2" />
                  <span className="text-sm text-muted-foreground">Ordered on {formatDate(order.timestamp)}</span>
                </div>
                <div className="flex items-center">
                  <MapPin className="h-4 w-4 text-muted-foreground mr-2" />
                  <span className="text-sm text-muted-foreground">
                    {order.orderType === 'pickup' ? 'Pickup' : 'Delivery'} - Ready by {getEstimatedTime()}
                  </span>
                </div>
                <div className="flex items-center">
                  <CreditCard className="h-4 w-4 text-muted-foreground mr-2" />
                  <span className="text-sm text-muted-foreground">Paid with {order.paymentMethod}</span>
                </div>
              </div>
            </div>

            {/* Customer Info */}
            <div>
              <h2 className="text-xl font-semibold text-foreground mb-4">Customer Information</h2>
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  {order.customer.firstName} {order.customer.lastName}
                </p>
                <p className="text-sm text-muted-foreground">{order.customer.email}</p>
                <p className="text-sm text-muted-foreground">{order.customer.phone}</p>
                {order.orderType === 'delivery' && (
                  <p className="text-sm text-muted-foreground">
                    {order.customer.address}, {order.customer.city}, {order.customer.state} {order.customer.zipCode}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Items & Total */}
        <div className="bg-card rounded-lg shadow-sm border border-border p-6 mb-6">
          <h2 className="text-xl font-semibold text-foreground mb-4">Order Summary</h2>
          <div className="space-y-3">
            {order.items.map((item, index) => (
              <div key={index} className="flex justify-between items-center py-2 border-b border-border last:border-b-0">
                <div>
                  <span className="font-medium text-foreground">{item.name}</span>
                  <span className="text-sm text-muted-foreground ml-2">x{item.quantity}</span>
                </div>
                <span className="font-medium text-foreground">${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          
          <div className="mt-4 pt-4 border-t border-border">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="text-foreground">${order.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Tax</span>
                <span className="text-foreground">${order.tax.toFixed(2)}</span>
              </div>
              {order.delivery > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Delivery</span>
                  <span className="text-foreground">${order.delivery.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-lg font-semibold pt-2 border-t border-border">
                <span className="text-foreground">Total</span>
                <span className="text-foreground">${order.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/menu"
            className="group inline-flex items-center justify-center px-6 py-3 rounded-lg text-base font-semibold text-primary-foreground bg-primary hover:bg-primary/90 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Menu
          </Link>
          
          <Link
            to={`/order/${order.id}`}
            className="inline-flex items-center justify-center px-6 py-3 rounded-lg text-base font-semibold text-foreground border border-border hover:bg-muted transition-colors"
          >
            View Order Details
          </Link>
          
          <button
            onClick={handlePrintReceipt}
            className="group inline-flex items-center justify-center px-6 py-3 rounded-lg text-base font-semibold text-foreground border border-border hover:bg-muted transition-colors"
          >
            <Download className="w-4 h-4 mr-2" />
            Print Receipt
          </button>
          
          <button
            onClick={handleEmailReceipt}
            className="group inline-flex items-center justify-center px-6 py-3 rounded-lg text-base font-semibold text-foreground border border-border hover:bg-muted transition-colors"
          >
            <Mail className="w-4 h-4 mr-2" />
            Email Receipt
          </button>
        </div>

        {/* Status Announcement for Screen Readers */}
        <div className="sr-only" aria-live="polite">
          Order {order.id} confirmed. Status: {order.status}. Ready by {getEstimatedTime()}.
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;
