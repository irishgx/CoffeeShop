// src/components/POSSystem.tsx
import React, { useState, useEffect, useMemo } from 'react';
import { 
  ShoppingCart, 
  Plus, 
  Minus, 
  Trash2, 
  CreditCard, 
  DollarSign, 
  User, 
  Search, 
  Receipt, 
  Calculator,
  Package,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';
import { customerStorage } from '../utils/customerStorage';
import { salesStorage } from '../utils/salesStorage';
import { userStorage } from '../utils/userStorage';
import type { Customer } from '../types/customer';
import type { Sale, SaleItem } from '../utils/salesStorage';

interface MenuItem {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  image?: string;
  inStock: boolean;
  preparationTime: number; // in minutes
}

interface CartItem {
  menuItem: MenuItem;
  quantity: number;
  customizations: string[];
  specialInstructions: string;
}

interface PaymentMethod {
  type: 'cash' | 'card' | 'mobile' | 'other';
  label: string;
  icon: React.ComponentType<any>;
}

const POSSystem: React.FC = () => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod['type']>('card');
  const [cashReceived, setCashReceived] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastSale, setLastSale] = useState<Sale | null>(null);

  // Sample menu items - in a real app, this would come from inventory management
  const menuItems: MenuItem[] = [
    // Coffee
    { id: '1', name: 'Espresso', category: 'coffee', price: 2.50, description: 'Rich, bold espresso shot', inStock: true, preparationTime: 2 },
    { id: '2', name: 'Americano', category: 'coffee', price: 3.00, description: 'Espresso with hot water', inStock: true, preparationTime: 3 },
    { id: '3', name: 'Latte', category: 'coffee', price: 4.50, description: 'Espresso with steamed milk', inStock: true, preparationTime: 4 },
    { id: '4', name: 'Cappuccino', category: 'coffee', price: 4.00, description: 'Espresso with milk and foam', inStock: true, preparationTime: 4 },
    { id: '5', name: 'Mocha', category: 'coffee', price: 5.00, description: 'Espresso with chocolate', inStock: true, preparationTime: 5 },
    { id: '6', name: 'Cold Brew', category: 'coffee', price: 3.50, description: 'Smooth, cold-brewed coffee', inStock: true, preparationTime: 1 },
    
    // Pastries
    { id: '7', name: 'Croissant', category: 'pastry', price: 3.50, description: 'Buttery, flaky croissant', inStock: true, preparationTime: 1 },
    { id: '8', name: 'Muffin', category: 'pastry', price: 2.75, description: 'Fresh baked muffin', inStock: true, preparationTime: 1 },
    { id: '9', name: 'Bagel', category: 'pastry', price: 2.50, description: 'Fresh bagel with cream cheese', inStock: true, preparationTime: 2 },
    { id: '10', name: 'Danish', category: 'pastry', price: 3.25, description: 'Sweet pastry with fruit', inStock: true, preparationTime: 1 },
    
    // Sandwiches
    { id: '11', name: 'Turkey Sandwich', category: 'sandwich', price: 8.50, description: 'Fresh turkey with lettuce', inStock: true, preparationTime: 5 },
    { id: '12', name: 'Veggie Wrap', category: 'sandwich', price: 7.50, description: 'Fresh vegetables in wrap', inStock: true, preparationTime: 4 },
    { id: '13', name: 'Grilled Cheese', category: 'sandwich', price: 6.00, description: 'Classic grilled cheese', inStock: true, preparationTime: 3 },
    
    // Beverages
    { id: '14', name: 'Fresh Juice', category: 'beverage', price: 4.00, description: 'Freshly squeezed orange juice', inStock: true, preparationTime: 2 },
    { id: '15', name: 'Smoothie', category: 'beverage', price: 5.50, description: 'Mixed berry smoothie', inStock: true, preparationTime: 3 },
    { id: '16', name: 'Tea', category: 'beverage', price: 2.50, description: 'Hot or iced tea selection', inStock: true, preparationTime: 2 },
  ];

  const categories = ['all', 'coffee', 'pastry', 'sandwich', 'beverage'];

  const paymentMethods: PaymentMethod[] = [
    { type: 'card', label: 'Credit/Debit Card', icon: CreditCard },
    { type: 'cash', label: 'Cash', icon: DollarSign },
    { type: 'mobile', label: 'Mobile Pay', icon: User },
    { type: 'other', label: 'Other', icon: Receipt },
  ];

  // Filter menu items based on search and category
  const filteredMenuItems = useMemo(() => {
    return menuItems.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           item.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
      return matchesSearch && matchesCategory && item.inStock;
    });
  }, [searchTerm, selectedCategory]);

  // Calculate cart totals
  const cartTotals = useMemo(() => {
    const subtotal = cart.reduce((sum, item) => sum + (item.menuItem.price * item.quantity), 0);
    const tax = subtotal * 0.08; // 8% tax
    const total = subtotal + tax;
    return { subtotal, tax, total };
  }, [cart]);

  // Calculate change for cash payments
  const change = useMemo(() => {
    if (paymentMethod === 'cash' && cashReceived >= cartTotals.total) {
      return cashReceived - cartTotals.total;
    }
    return 0;
  }, [paymentMethod, cashReceived, cartTotals.total]);

  const addToCart = (menuItem: MenuItem) => {
    setCart(prev => {
      const existingItem = prev.find(item => item.menuItem.id === menuItem.id);
      if (existingItem) {
        return prev.map(item =>
          item.menuItem.id === menuItem.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        return [...prev, {
          menuItem,
          quantity: 1,
          customizations: [],
          specialInstructions: ''
        }];
      }
    });
  };

  const updateQuantity = (menuItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(menuItemId);
    } else {
      setCart(prev =>
        prev.map(item =>
          item.menuItem.id === menuItemId
            ? { ...item, quantity }
            : item
        )
      );
    }
  };

  const removeFromCart = (menuItemId: string) => {
    setCart(prev => prev.filter(item => item.menuItem.id !== menuItemId));
  };

  const clearCart = () => {
    setCart([]);
    setSelectedCustomer(null);
    setCashReceived(0);
  };

  const processPayment = async () => {
    if (cart.length === 0) return;
    if (paymentMethod === 'cash' && cashReceived < cartTotals.total) return;

    setIsProcessing(true);
    try {
      // Create sale record
      const saleItems: SaleItem[] = cart.map(item => ({
        name: item.menuItem.name,
        quantity: item.quantity,
        unitPrice: item.menuItem.price,
        total: item.menuItem.price * item.quantity
      }));

      const sale: Omit<Sale, 'id'> = {
        timestamp: new Date().toISOString(),
        amount: cartTotals.total,
        items: saleItems,
        paymentMethod,
        customerName: selectedCustomer ? `${selectedCustomer.firstName} ${selectedCustomer.lastName}` : undefined,
        notes: `POS Sale - ${paymentMethod.toUpperCase()}`
      };

      const newSale = salesStorage.addSale(sale);
      setLastSale(newSale);

      // Update customer stats if customer is selected
      if (selectedCustomer) {
        customerStorage.updateCustomerStats(selectedCustomer.email, cartTotals.total);
      }

      // Clear cart and show receipt
      clearCart();
      setShowReceipt(true);
    } catch (error) {
      console.error('Payment processing failed:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const searchCustomers = (query: string) => {
    if (!query) {
      setSelectedCustomer(null);
      return;
    }
    const customers = customerStorage.search(query);
    if (customers.length > 0) {
      setSelectedCustomer(customers[0]);
    }
  };

  return (
    <div className="h-screen flex bg-background">
      {/* Left Panel - Menu */}
      <div className="w-2/3 p-6 overflow-y-auto">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
            <ShoppingCart className="h-6 w-6" />
            Point of Sale
          </h2>
          
          {/* Search and Category Filter */}
          <div className="flex gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <input
                type="text"
                placeholder="Search menu items..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-lg focus:ring-2 focus:ring-ring focus:border-ring bg-background text-foreground"
                style={{ border: '1px solid #374151' }}
              />
            </div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-2 rounded-lg bg-background text-foreground"
              style={{ border: '1px solid #374151' }}
            >
              {categories.map(category => (
                <option key={category} value={category}>
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {/* Customer Search */}
          <div className="mb-4">
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <input
                type="text"
                placeholder="Search customer by name or email..."
                onChange={(e) => searchCustomers(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-lg focus:ring-2 focus:ring-ring focus:border-ring bg-background text-foreground"
                style={{ border: '1px solid #374151' }}
              />
            </div>
            {selectedCustomer && (
              <div className="mt-2 p-2 bg-green-100 text-green-800 rounded-lg text-sm">
                <CheckCircle className="h-4 w-4 inline mr-1" />
                Customer: {selectedCustomer.firstName} {selectedCustomer.lastName} ({selectedCustomer.email})
              </div>
            )}
          </div>
        </div>

        {/* Menu Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredMenuItems.map(item => (
            <div
              key={item.id}
              className="bg-card p-4 rounded-lg shadow-md hover:shadow-lg transition-shadow cursor-pointer min-h-[140px] flex flex-col"
              style={{ border: '1px solid #374151' }}
              onClick={() => addToCart(item)}
            >
              <div className="flex justify-between items-start mb-2 min-h-[2.5rem]">
                <h3 className="font-semibold text-card-foreground text-sm leading-tight flex-1 pr-2 break-words">
                  {item.name}
                </h3>
                <span className="text-lg font-bold text-primary flex-shrink-0">
                  ${item.price.toFixed(2)}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mb-3 flex-1 leading-relaxed line-clamp-2">
                {item.description}
              </p>
              <div className="flex items-center justify-between text-xs text-muted-foreground mt-auto">
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3 flex-shrink-0" />
                  <span className="truncate">{item.preparationTime} min</span>
                </span>
                <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs whitespace-nowrap">
                  In Stock
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Panel - Cart and Payment */}
      <div className="w-1/3 bg-muted/30 p-6 flex flex-col">
        <div className="flex-1 flex flex-col min-h-0">
          <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <Package className="h-5 w-5" />
            Order Summary
          </h3>

          {/* Cart Items */}
          <div className="flex-1 flex flex-col min-h-0 mb-4">
            {/* Cart Header with Item Count and Quick Summary */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-muted-foreground">
                  {cart.length} {cart.length === 1 ? 'item' : 'items'} in cart
                </span>
                {cart.length > 0 && (
                  <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">
                    ${cartTotals.subtotal.toFixed(2)} subtotal
                  </span>
                )}
              </div>
              {cart.length > 0 && (
                <button
                  onClick={clearCart}
                  className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1 hover:bg-red-500/10 px-2 py-1 rounded transition-colors"
                >
                  <Trash2 className="h-3 w-3" />
                  Clear All
                </button>
              )}
            </div>
            
            {/* Scrollable Cart Items */}
            <div className="space-y-2 flex-1 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-transparent min-h-0">
              {cart.map(item => (
                <div key={item.menuItem.id} className="bg-card p-3 rounded-lg hover:bg-card/80 transition-colors" style={{ border: '1px solid #374151' }}>
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1 pr-2">
                      <h4 className="font-medium text-card-foreground text-sm leading-tight break-words">
                        {item.menuItem.name}
                      </h4>
                      <p className="text-xs text-muted-foreground mt-1">
                        ${item.menuItem.price.toFixed(2)} each
                      </p>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.menuItem.id)}
                      className="text-red-500 hover:text-red-700 flex-shrink-0 p-1 rounded-full hover:bg-red-500/10 transition-colors"
                      title="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.menuItem.id, item.quantity - 1)}
                        className="p-1.5 rounded-full hover:bg-muted flex-shrink-0 transition-colors"
                        title="Decrease quantity"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-8 text-center text-sm font-medium bg-muted rounded px-2 py-1">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.menuItem.id, item.quantity + 1)}
                        className="p-1.5 rounded-full hover:bg-muted flex-shrink-0 transition-colors"
                        title="Increase quantity"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <div className="text-right">
                      <span className="font-semibold text-sm text-card-foreground">
                        ${(item.menuItem.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {cart.length === 0 && (
            <div className="text-center py-12 text-muted-foreground flex-1 flex flex-col items-center justify-center">
              <div className="bg-muted/30 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                <ShoppingCart className="h-10 w-10 opacity-60" />
              </div>
              <h4 className="font-medium text-foreground mb-1">Your cart is empty</h4>
              <p className="text-sm">Browse the menu and add items to get started</p>
            </div>
          )}
        </div>

        {/* Payment Section */}
        {cart.length > 0 && (
          <div className="pt-4" style={{ borderTop: '1px solid #374151' }}>
            {/* Totals */}
            <div className="space-y-2 mb-4">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>${cartTotals.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Tax (8%):</span>
                <span>${cartTotals.tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold pt-2" style={{ borderTop: '1px solid #374151' }}>
                <span>Total:</span>
                <span>${cartTotals.total.toFixed(2)}</span>
              </div>
            </div>

            {/* Payment Method */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-muted-foreground mb-2">
                Payment Method
              </label>
              <div className="grid grid-cols-2 gap-2">
                {paymentMethods.map(method => {
                  const Icon = method.icon;
                  return (
                    <button
                      key={method.type}
                      onClick={() => setPaymentMethod(method.type)}
                      className={`p-3 rounded-lg transition-colors flex items-center gap-2 ${
                        paymentMethod === method.type
                          ? 'bg-primary/10 text-primary'
                          : ''
                      }`}
                      style={{ border: paymentMethod === method.type ? '1px solid #f97316' : '1px solid #374151' }}
                    >
                      <Icon className="h-4 w-4" />
                      <span className="text-sm">{method.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Cash Payment */}
            {paymentMethod === 'cash' && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-muted-foreground mb-2">
                  Cash Received
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={cashReceived}
                  onChange={(e) => setCashReceived(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg bg-background text-foreground"
                  style={{ border: '1px solid #374151' }}
                  placeholder="0.00"
                />
                {cashReceived > 0 && (
                  <div className="mt-2 text-sm">
                    {cashReceived >= cartTotals.total ? (
                      <div className="text-green-600 flex items-center gap-1">
                        <CheckCircle className="h-4 w-4" />
                        Change: ${change.toFixed(2)}
                      </div>
                    ) : (
                      <div className="text-red-600 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        Need: ${(cartTotals.total - cashReceived).toFixed(2)} more
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-2">
              <button
                onClick={processPayment}
                disabled={isProcessing || (paymentMethod === 'cash' && cashReceived < cartTotals.total)}
                className="w-full py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isProcessing ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Processing...
                  </>
                ) : (
                  <>
                    <Calculator className="h-4 w-4" />
                    Process Payment
                  </>
                )}
              </button>
              <button
                onClick={clearCart}
                className="w-full py-2 rounded-lg hover:bg-muted transition-colors"
                style={{ border: '1px solid #374151' }}
              >
                Clear Cart
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Receipt Modal */}
      {showReceipt && lastSale && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-card p-6 rounded-lg shadow-lg max-w-md w-full mx-4">
            <div className="text-center mb-4">
              <Receipt className="h-12 w-12 text-primary mx-auto mb-2" />
              <h3 className="text-lg font-semibold">Payment Successful!</h3>
            </div>
            
            <div className="space-y-2 mb-4 text-sm">
              <div className="flex justify-between">
                <span>Sale ID:</span>
                <span className="font-mono">{lastSale.id}</span>
              </div>
              <div className="flex justify-between">
                <span>Time:</span>
                <span>{new Date(lastSale.timestamp).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Payment:</span>
                <span>{lastSale.paymentMethod.toUpperCase()}</span>
              </div>
              {lastSale.customerName && (
                <div className="flex justify-between">
                  <span>Customer:</span>
                  <span>{lastSale.customerName}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-lg pt-2" style={{ borderTop: '1px solid #374151' }}>
                <span>Total:</span>
                <span>${lastSale.amount.toFixed(2)}</span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setShowReceipt(false)}
                className="flex-1 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90"
              >
                Close
              </button>
              <button
                onClick={() => {
                  setShowReceipt(false);
                  // In a real app, this would print the receipt
                  console.log('Print receipt:', lastSale);
                }}
                className="flex-1 py-2 rounded-lg hover:bg-muted"
                style={{ border: '1px solid #374151' }}
              >
                Print Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default POSSystem;
