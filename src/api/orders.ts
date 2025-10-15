// Simple API simulation for order creation
// In a real app, this would be a proper backend endpoint

export interface CreateOrderRequest {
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
  paymentMethodId: string; // Stripe paymentMethodId (tokenized)
}

export interface CreateOrderResponse {
  orderId: string;
  status: string;
  message: string;
}

export interface CreatePaymentIntentRequest {
  amountInCents: number; // integer smallest currency unit
  paymentMethodId: string;
}

export interface CreatePaymentIntentResponse {
  clientSecret: string;
  status: 'requires_confirmation' | 'succeeded' | 'requires_action';
}

// Mock createPaymentIntent to scaffold server-side shape
export const createPaymentIntent = async (
  data: CreatePaymentIntentRequest
): Promise<CreatePaymentIntentResponse> => {
  // Call Vercel serverless function
  const res = await fetch('/api/stripe/create-payment-intent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    throw new Error('Failed to create payment intent');
  }
  return await res.json();
};

// Simulate API endpoint
export const createOrder = async (orderData: CreateOrderRequest): Promise<CreateOrderResponse> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Generate order ID
  const orderId = `ORD-${Date.now()}`;
  
  // In a real app, this would:
  // 1. Validate the order data
  // 2. Process payment
  // 3. Save to database
  // 4. Send confirmation email
  // 5. Notify kitchen/dashboard
  // 6. Emit real-time events
  
  // Simulate success
  return {
    orderId,
    status: 'confirmed',
    message: 'Order created successfully'
  };
};

// Simulate notification to dashboard
export const notifyDashboard = async (orderId: string, orderData: CreateOrderRequest) => {
  // In a real app, this would:
  // 1. Emit WebSocket event to dashboard
  // 2. Send push notification
  // 3. Update real-time order queue
  
  // For now, we'll use a simple approach:
  // Store the notification in localStorage for the dashboard to poll
  const notification = {
    id: `notif-${Date.now()}`,
    type: 'new-order',
    orderId,
    timestamp: new Date().toISOString(),
    data: orderData
  };
  
  const notifications = JSON.parse(localStorage.getItem('dashboard-notifications') || '[]');
  notifications.push(notification);
  localStorage.setItem('dashboard-notifications', JSON.stringify(notifications));
  
  // Simulate WebSocket emit (in a real app, this would be actual WebSocket)
  if (typeof window !== 'undefined' && window.dispatchEvent) {
    window.dispatchEvent(new CustomEvent('new-order', { 
      detail: { orderId, orderData } 
    }));
  }
};
