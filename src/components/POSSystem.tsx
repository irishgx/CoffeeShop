// src/components/POSSystem.tsx
import React, { useState, useEffect, useMemo } from 'react';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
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
        total: item.menuItem.price * item.quantity,
        category: item.menuItem.category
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
    <div className="min-h-screen flex flex-col lg:flex-row bg-gradient-to-br from-background to-muted/20">
      {/* Left Panel - Menu */}
      <div className="flex-1 lg:w-2/3 p-4 lg:p-6 overflow-y-auto">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-3xl font-bold text-foreground flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <ShoppingCart className="h-6 w-6 text-primary" />
              </div>
              Point of Sale
            </h2>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>{new Date().toLocaleTimeString()}</span>
            </div>
          </div>
          
          {/* Search and Category Filter */}
          <div className="p-4 mb-6 rounded-xl hover:bg-muted/50 transition-colors border-b border-muted-foreground/10 last:border-b-0">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <input
                  type="text"
                  placeholder="Search menu items..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-lg focus:ring-2 focus:ring-primary/50 bg-background/80 text-foreground shadow-sm border border-border/50 transition-all duration-200"
                />
              </div>
              <div className="flex gap-2 overflow-x-auto">
                {categories.map(category => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-4 py-3 rounded-lg font-medium text-sm whitespace-nowrap transition-all duration-200 ${
                      selectedCategory === category
                        ? 'bg-primary text-primary-foreground shadow-md'
                        : 'bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground'
                    }`}
                  >
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Customer Search */}
          <div className="p-4 mb-6 rounded-xl hover:bg-muted/50 transition-colors border-b border-muted-foreground/10 last:border-b-0">
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <input
                type="text"
                placeholder="Search customer by name or email..."
                onChange={(e) => searchCustomers(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-lg focus:ring-2 focus:ring-primary/50 bg-background/80 text-foreground shadow-sm border border-border/50 transition-all duration-200"
              />
            </div>
            {selectedCustomer && (
              <div className="mt-3 p-3 bg-green-50 border border-green-200 text-green-800 rounded-lg text-sm flex items-center gap-2">
                <CheckCircle className="h-4 w-4 flex-shrink-0" />
                <div>
                  <div className="font-medium">
                    {selectedCustomer.firstName} {selectedCustomer.lastName}
                  </div>
                  <div className="text-xs text-green-600">
                    {selectedCustomer.email} • Total Spent: ${selectedCustomer.totalSpent.toFixed(2)}
                  </div>
                </div>
                <button
                  onClick={() => setSelectedCustomer(null)}
                  className="ml-auto text-green-600 hover:text-green-800 p-1 rounded-full hover:bg-green-100 transition-colors"
                >
                  <XCircle className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Menu Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredMenuItems.map(item => (
            <Card
              key={item.id}
              className="group p-4 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer hover:scale-[1.02] flex flex-col min-h-[160px]"
              onClick={() => addToCart(item)}
            >
              <div className="flex justify-between items-start mb-3 min-h-[2.5rem]">
                <h3 className="font-semibold text-card-foreground text-sm leading-tight flex-1 pr-2 break-words group-hover:text-primary transition-colors">
                  {item.name}
                </h3>
                <div className="flex flex-col items-end">
                  <span className="text-lg font-bold text-primary flex-shrink-0">
                    ${item.price.toFixed(2)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {item.category}
                  </span>
                </div>
              </div>
              <p className="text-xs text-muted-foreground mb-4 flex-1 leading-relaxed line-clamp-2">
                {item.description}
              </p>
              <div className="flex items-center justify-between text-xs text-muted-foreground mt-auto">
                <span className="flex items-center gap-1 bg-muted/50 px-2 py-1 rounded-full">
                  <Clock className="h-3 w-3 flex-shrink-0" />
                  <span className="truncate">{item.preparationTime} min</span>
                </span>
                <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs whitespace-nowrap font-medium">
                  In Stock
                </span>
              </div>
              <div className="absolute inset-0 rounded-xl bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            </Card>
          ))}
        </div>
      </div>

      {/* Right Panel - Cart and Payment */}
      <div className="w-full lg:w-1/3 bg-gradient-to-b from-muted/40 to-muted/60 backdrop-blur-sm p-4 lg:p-6 flex flex-col border-l border-border/50">
        <div className="flex-1 flex flex-col min-h-0">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-foreground flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Package className="h-5 w-5 text-primary" />
              </div>
              Order Summary
            </h3>
            {cart.length > 0 && (
              <div className="text-sm text-muted-foreground">
                {cart.reduce((sum, item) => sum + item.quantity, 0)} items
              </div>
            )}
          </div>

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
            <div className="space-y-3 flex-1 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-transparent min-h-0">
              {cart.map(item => (
                <div key={item.menuItem.id} className="bg-card p-4 rounded-xl transition-colors duration-200 shadow-sm hover:shadow-md">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1 pr-2">
                      <h4 className="font-semibold text-card-foreground text-sm leading-tight break-words">
                        {item.menuItem.name}
                      </h4>
                      <p className="text-xs text-muted-foreground mt-1">
                        ${item.menuItem.price.toFixed(2)} each • {item.menuItem.category}
                      </p>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.menuItem.id)}
                      className="text-red-500 hover:text-red-700 flex-shrink-0 p-2 rounded-full hover:bg-red-500/10 transition-all duration-200"
                      title="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.menuItem.id, item.quantity - 1)}
                        className="p-2 rounded-full hover:bg-muted/80 flex-shrink-0 transition-all duration-200 hover:scale-110"
                        title="Decrease quantity"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-10 text-center text-sm font-bold bg-primary/10 text-primary rounded-lg px-3 py-2">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.menuItem.id, item.quantity + 1)}
                        className="p-2 rounded-full hover:bg-muted/80 flex-shrink-0 transition-all duration-200 hover:scale-110"
                        title="Increase quantity"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-lg text-card-foreground">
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
          <div className="pt-6 border-t border-border/50 bg-card/30 backdrop-blur-sm rounded-xl p-4 -mx-4 lg:-mx-6 mt-4">
            {/* Totals */}
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal:</span>
                <span className="font-medium">${cartTotals.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Tax (8%):</span>
                <span className="font-medium">${cartTotals.tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xl font-bold pt-3 border-t border-border/50">
                <span>Total:</span>
                <span className="text-primary">${cartTotals.total.toFixed(2)}</span>
              </div>
            </div>

          {/* Payment Method */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-foreground mb-3">
              Payment Method
            </label>
            <div
              className="grid grid-cols-1 sm:grid-cols-2 gap-3"
              role="radiogroup"
              aria-label="Payment Method"
              onKeyDown={(e) => {
                const currentIndex = paymentMethods.findIndex(m => m.type === paymentMethod);
                if (currentIndex === -1) return;
                if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                  const next = (currentIndex + 1) % paymentMethods.length;
                  setPaymentMethod(paymentMethods[next].type);
                  e.preventDefault();
                }
                if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                  const prev = (currentIndex - 1 + paymentMethods.length) % paymentMethods.length;
                  setPaymentMethod(paymentMethods[prev].type);
                  e.preventDefault();
                }
              }}
            >
              {paymentMethods.map(method => {
                const Icon = method.icon;
                const selected = paymentMethod === method.type;
                return (
                  <button
                    key={method.type}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setPaymentMethod(method.type)}
                    className={`p-4 rounded-xl transition-colors duration-150 flex items-center gap-3 justify-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 ${
                      selected
                        ? 'bg-primary text-primary-foreground shadow-md ring-2 ring-primary/30'
                        : 'bg-muted/60 hover:bg-muted text-foreground shadow-sm border border-border/30'
                    }`}
                  >
                    <Icon className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
                    <span className="text-sm font-medium whitespace-nowrap overflow-hidden text-ellipsis">{method.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

            {/* Cash Payment */}
            {paymentMethod === 'cash' && (
              <div className="mb-6">
                <label className="block text-sm font-semibold text-foreground mb-3">
                  Cash Received
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={cashReceived}
                  onChange={(e) => setCashReceived(parseFloat(e.target.value) || 0)}
                  className="w-full px-4 py-3 rounded-xl bg-background/80 text-foreground shadow-sm border border-border/50 focus:ring-2 focus:ring-primary/50 transition-all duration-200 text-lg font-medium"
                  placeholder="0.00"
                />
                {cashReceived > 0 && (
                  <div className="mt-3 p-3 rounded-xl text-sm font-medium">
                    {cashReceived >= cartTotals.total ? (
                      <div className="text-green-700 bg-green-50 border border-green-200 flex items-center gap-2">
                        <CheckCircle className="h-5 w-5" />
                        <span>Change: ${change.toFixed(2)}</span>
                      </div>
                    ) : (
                      <div className="text-red-700 bg-red-50 border border-red-200 flex items-center gap-2">
                        <AlertCircle className="h-5 w-5" />
                        <span>Need: ${(cartTotals.total - cashReceived).toFixed(2)} more</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-3">
              <Button
                onClick={processPayment}
                isLoading={isProcessing}
                disabled={isProcessing || (paymentMethod === 'cash' && cashReceived < cartTotals.total)}
                className="w-full py-4 rounded-xl flex items-center justify-center gap-3 font-semibold text-lg shadow-lg hover:shadow-xl"
              >
                {!isProcessing && <Calculator className="h-5 w-5" />}
                {isProcessing ? 'Processing Payment...' : `Process Payment - $${cartTotals.total.toFixed(2)}`}
              </Button>
              <Button onClick={clearCart} variant="secondary" className="w-full py-3 rounded-xl flex items-center justify-center gap-2">
                <Trash2 className="h-4 w-4" />
                Clear Cart
              </Button>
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
              <div className="flex justify-between font-bold text-lg pt-2 border-t border-muted-foreground/20">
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
                className="flex-1 py-2 rounded-lg hover:bg-muted shadow-sm"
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
