import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import { CreditCard, MapPin, User, Phone, Mail, ShoppingBag, ArrowLeft, CheckCircle, ArrowRight, Check } from 'lucide-react';
import { CardElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { createOrder, notifyDashboard } from '../api/orders';
import { Button } from '../components/ui/Button';

// Analytics helper function
declare global {
  interface Window {
    analytics?: {
      track: (event: string, properties?: Record<string, any>) => void;
    };
  }
}

const trackEvent = (event: string, properties?: Record<string, any>) => {
  if (typeof window !== 'undefined' && window.analytics) {
    window.analytics.track(event, properties);
  }
};

interface CustomerInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
}

interface PaymentInfo {
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  cardName: string;
}

const Checkout: React.FC = () => {
  const navigate = useNavigate();
  const { state: cartState, dispatch: cartDispatch, cartTotal } = useCart();
  const { state: authState } = useAuth();
  const stripe = useStripe();
  const elements = useElements();
  
  // Ensure the page is scrolled to the top on mount/navigation
  useEffect(() => {
    if (typeof window !== 'undefined' && 'scrollTo' in window) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
  }, []);

  const [step, setStep] = useState<'info' | 'payment' | 'confirmation'>('info');
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderId, setOrderId] = useState<string>('');
  
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo>({
    firstName: authState.user?.firstName || '',
    lastName: authState.user?.lastName || '',
    email: authState.user?.email || '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: ''
  });
  
  // Deprecated local card storage: handled by Stripe Elements now
  const [paymentInfo, setPaymentInfo] = useState<PaymentInfo>({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardName: ''
  });

  const [orderType, setOrderType] = useState<'pickup' | 'delivery'>('pickup');
  const [deliveryFee] = useState(2.99);
  const [taxRate] = useState(0.08);
  
  const subtotal = cartTotal;
  const tax = subtotal * taxRate;
  const delivery = orderType === 'delivery' ? deliveryFee : 0;
  const total = subtotal + tax + delivery;

  useEffect(() => {
    if (cartState.items.length === 0) {
      navigate('/menu');
    }
  }, [cartState.items.length, navigate]);

  const handleCustomerInfoChange = (field: keyof CustomerInfo, value: string) => {
    setCustomerInfo(prev => ({ ...prev, [field]: value }));
  };

  const handlePaymentInfoChange = (field: keyof PaymentInfo, value: string) => {
    setPaymentInfo(prev => ({ ...prev, [field]: value }));
  };

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    if (parts.length) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  const formatExpiryDate = (value: string) => {
    const v = value.replace(/\D/g, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  const handlePaymentInfoChangeFormatted = (field: keyof PaymentInfo, value: string) => {
    let formattedValue = value;
    if (field === 'cardNumber') {
      formattedValue = formatCardNumber(value);
    } else if (field === 'expiryDate') {
      formattedValue = formatExpiryDate(value);
    } else if (field === 'cvv') {
      formattedValue = value.replace(/\D/g, '').substring(0, 4);
    }
    setPaymentInfo(prev => ({ ...prev, [field]: formattedValue }));
  };

  const handleNextStep = async () => {
    if (step === 'info') {
      trackEvent('continue_to_payment_click');
      setStep('payment');
    } else if (step === 'payment') {
      trackEvent('place_order_click');
      await processOrder();
    }
  };

  const processOrder = async () => {
    setIsProcessing(true);
    
    try {
      if (!stripe || !elements) {
        throw new Error('Stripe not initialized');
      }

      // Track order submission attempt
      trackEvent('order_submit_attempt', { 
        orderId: null, 
        amount: total, 
        items: cartState.items.length 
      });
      
      // Create PaymentMethod via Stripe (tokenization)
      const cardElement = elements.getElement(CardElement);
      if (!cardElement) throw new Error('Card element not found');
      const pmResult = await stripe.createPaymentMethod({
        type: 'card',
        card: cardElement,
        billing_details: {
          name: `${customerInfo.firstName} ${customerInfo.lastName}`.trim() || undefined,
          email: customerInfo.email || undefined,
          phone: customerInfo.phone || undefined,
        },
      });
      if (pmResult.error) {
        throw new Error(pmResult.error.message || 'Payment method creation failed');
      }
      const paymentMethodId = pmResult.paymentMethod?.id as string;

      // Create order via API with paymentMethodId only
      const orderData = {
        customer: customerInfo,
        items: cartState.items,
        orderType,
        subtotal,
        tax,
        delivery: orderType === 'delivery' ? deliveryFee : 0,
        total,
        paymentMethod: paymentMethodId
      };
      
      const { orderId: newOrderId } = await createOrder(orderData);
      
      // Notify dashboard of new order
      await notifyDashboard(newOrderId, orderData);
      setOrderId(newOrderId);
      
      // Save order to localStorage for local state management
      const order = {
        id: newOrderId,
        timestamp: new Date().toISOString(),
        customer: customerInfo,
        items: cartState.items,
        orderType,
        subtotal,
        tax,
        delivery: orderType === 'delivery' ? deliveryFee : 0,
        total,
        status: 'confirmed',
        paymentMethod: 'card'
      };
      
      const existingOrders = JSON.parse(localStorage.getItem('orders') || '[]');
      existingOrders.push(order);
      localStorage.setItem('orders', JSON.stringify(existingOrders));
      
      // Clear cart
      cartDispatch({ type: 'CLEAR_CART' });
      cartDispatch({ type: 'TOGGLE_CART' });
      
      // Track successful order placement
      trackEvent('order_submit_success', { 
        orderId: newOrderId, 
        amount: total, 
        items: cartState.items.length 
      });
      
      // Navigate to order confirmation page
      navigate(`/order/confirmation/${newOrderId}`);
      
    } catch (error) {
      console.error('Order processing failed:', error);
      
      // Track failed order submission
      trackEvent('order_submit_failure', { 
        orderId: null, 
        amount: total, 
        items: cartState.items.length,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      
      // Show error message (in a real app, this would be a toast notification)
      alert('Failed to process your order. Please try again.');
      
    } finally {
      setIsProcessing(false);
    }
  };

  const handleBackToMenu = () => {
    navigate('/menu');
  };

  const handleViewOrder = () => {
    navigate(`/order/${orderId}`);
  };

  if (cartState.items.length === 0 && step !== 'confirmation') {
    return null;
  }

  return (
    <div className="bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {step === 'info' && (
              <div className="bg-card rounded-lg shadow-md p-6">
                <h2 className="text-xl font-semibold mb-4 flex items-center">
                  <User className="h-5 w-5 mr-2 text-primary" />
                  Customer Information
                </h2>
                
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      First Name *
                    </label>
                    <input
                      type="text"
                      value={customerInfo.firstName}
                      onChange={(e) => handleCustomerInfoChange('firstName', e.target.value)}
                        className="w-full px-3 py-2 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-foreground border-input"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Last Name *
                    </label>
                    <input
                      type="text"
                      value={customerInfo.lastName}
                      onChange={(e) => handleCustomerInfoChange('lastName', e.target.value)}
                        className="w-full px-3 py-2 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-foreground border-input"
                      required
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Email *
                    </label>
                    <input
                      type="email"
                      value={customerInfo.email}
                      onChange={(e) => handleCustomerInfoChange('email', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-foreground border-input"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Phone *
                    </label>
                    <input
                      type="tel"
                      value={customerInfo.phone}
                      onChange={(e) => handleCustomerInfoChange('phone', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-foreground border-input"
                      required
                    />
                  </div>
                </div>

                {/* Order Type */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-foreground mb-3">
                    Order Type *
                  </label>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => setOrderType('pickup')}
                      className={`p-4 rounded-lg text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 ${
                        orderType === 'pickup'
                          ? 'bg-primary/10 text-primary ring-1 ring-primary/40'
                          : 'bg-muted/60 hover:bg-muted text-foreground'
                      }`}
                    >
                      <MapPin className="h-6 w-6 mx-auto mb-2" />
                      <div className="font-medium">Pickup</div>
                      <div className="text-sm text-muted-foreground">Ready in 15-20 min</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setOrderType('delivery')}
                      className={`p-4 rounded-lg text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 ${
                        orderType === 'delivery'
                          ? 'bg-primary/10 text-primary ring-1 ring-primary/40'
                          : 'bg-muted/60 hover:bg-muted text-foreground'
                      }`}
                    >
                      <MapPin className="h-6 w-6 mx-auto mb-2" />
                      <div className="font-medium">Delivery</div>
                      <div className="text-sm text-muted-foreground">30-45 min + $2.99</div>
                    </button>
                  </div>
                </div>

                {orderType === 'delivery' && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">Delivery Address</h3>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        Street Address *
                      </label>
                      <input
                        type="text"
                        value={customerInfo.address}
                        onChange={(e) => handleCustomerInfoChange('address', e.target.value)}
                        className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                        required
                      />
                    </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">
                          City *
                        </label>
                        <input
                          type="text"
                          value={customerInfo.city}
                          onChange={(e) => handleCustomerInfoChange('city', e.target.value)}
                        className="w-full px-3 py-2 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-foreground border-input"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">
                          State *
                        </label>
                        <input
                          type="text"
                          value={customerInfo.state}
                          onChange={(e) => handleCustomerInfoChange('state', e.target.value)}
                        className="w-full px-3 py-2 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-foreground border-input"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">
                          ZIP Code *
                        </label>
                        <input
                          type="text"
                          value={customerInfo.zipCode}
                          onChange={(e) => handleCustomerInfoChange('zipCode', e.target.value)}
                        className="w-full px-3 py-2 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-foreground border-input"
                          required
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {step === 'payment' && (
              <div className="bg-card rounded-lg shadow-md p-6">
                <h2 className="text-xl font-semibold mb-4 flex items-center">
                  <CreditCard className="h-5 w-5 mr-2 text-primary" />
                  Payment Information
                </h2>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Card Details *
                    </label>
                    <div className="px-3 py-2 rounded-lg bg-background border-input border">
                      <CardElement options={{ hidePostalCode: true }} />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {step === 'confirmation' && (
              <div className="bg-card rounded-lg shadow-sm border border-border p-6 text-center">
                <div className="mb-6">
                  <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
                  <h2 className="text-2xl font-semibold text-foreground mb-2">
                    Order Confirmed!
                  </h2>
                  <p className="text-muted-foreground mb-4">
                    Your order has been placed successfully.
                  </p>
                  <div className="bg-muted/50 rounded-lg p-4 mb-6">
                    <p className="font-medium">Order ID: {orderId}</p>
                    <p className="text-sm text-muted-foreground">
                      {orderType === 'pickup' 
                        ? 'Ready for pickup in 15-20 minutes'
                        : 'Delivery estimated in 30-45 minutes'
                      }
                    </p>
                  </div>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button onClick={handleBackToMenu} variant="secondary">
                    Continue Shopping
                  </Button>
                  <Button onClick={handleViewOrder}>
                    View Order Details
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-card rounded-lg shadow-md p-6 sticky top-6">
              <h3 className="text-lg font-semibold mb-4">Order Summary</h3>
              
              <div className="space-y-3 mb-3">
                {cartState.items.map((item) => (
                  <div key={item.id} className="flex justify-between items-center">
                    <div className="flex-1">
                      <p className="font-medium text-sm">{item.name}</p>
                      <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                    </div>
                    <p className="font-medium text-sm">${(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                ))}
              </div>
              
              <div className="space-y-2 border-t border-border pt-4">
                <div className="flex justify-between text-sm">
                  <span>Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Tax (8%)</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
                {orderType === 'delivery' && (
                  <div className="flex justify-between text-sm">
                    <span>Delivery Fee</span>
                    <span>${deliveryFee.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-semibold border-t border-border pt-2">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>
              
              {step !== 'confirmation' && (
                <Button
                  onClick={handleNextStep}
                  isLoading={isProcessing}
                  className="group w-full mt-4 py-3"
                  aria-label={step === 'info' ? 'Continue to payment' : 'Place order'}
                  aria-busy={isProcessing}
                >
                  <span className="flex items-center justify-center">
                    {step === 'info' ? (
                      <>
                        <span>Continue to Payment</span>
                        <ArrowRight className="w-4 h-4 ml-2 text-primary-foreground motion-safe:transition-transform motion-safe:duration-150 motion-safe:group-hover:scale-110 motion-safe:group-hover:-translate-y-0.5 motion-reduce:group-hover:scale-100 motion-reduce:group-hover:translate-y-0" />
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4 mr-2 text-primary-foreground motion-safe:transition-transform motion-safe:duration-150 motion-safe:group-hover:scale-110 motion-safe:group-hover:-translate-y-0.5 motion-reduce:group-hover:scale-100 motion-reduce:group-hover:translate-y-0" />
                        <span>Place Order</span>
                      </>
                    )}
                  </span>
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
