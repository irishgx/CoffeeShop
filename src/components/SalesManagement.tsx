import React, { useState, useMemo, Fragment } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, DollarSign, Search, Edit, Trash, Calendar, CreditCard, Smartphone, Banknote, Receipt } from 'lucide-react';
import { Transition, Dialog } from '@headlessui/react';
import { salesStorage, type Sale, type SaleItem } from '../utils/salesStorage';

// Form validation schema
const saleItemSchema = z.object({
  name: z.string().min(1, 'Item name is required'),
  quantity: z.number().min(1, 'Quantity must be at least 1'),
  unitPrice: z.number().min(0, 'Price must be positive'),
  category: z.string().min(1, 'Category is required'),
});

const saleSchema = z.object({
  amount: z.number().min(0.01, 'Amount must be greater than 0'),
  items: z.array(saleItemSchema).min(1, 'At least one item is required'),
  paymentMethod: z.enum(['cash', 'card', 'mobile', 'other']),
  customerName: z.string().optional(),
  notes: z.string().optional(),
});

type SaleFormData = z.infer<typeof saleSchema>;
type SaleItemFormData = z.infer<typeof saleItemSchema>;

// Predefined menu items for quick selection
const MENU_ITEMS = [
  { name: 'Americano', unitPrice: 3.50, category: 'Coffee' },
  { name: 'Latte', unitPrice: 4.25, category: 'Coffee' },
  { name: 'Cappuccino', unitPrice: 4.00, category: 'Coffee' },
  { name: 'Espresso', unitPrice: 2.75, category: 'Coffee' },
  { name: 'Mocha', unitPrice: 4.75, category: 'Coffee' },
  { name: 'Croissant', unitPrice: 2.50, category: 'Food' },
  { name: 'Muffin', unitPrice: 3.00, category: 'Food' },
  { name: 'Bagel', unitPrice: 2.75, category: 'Food' },
  { name: 'Tea', unitPrice: 2.25, category: 'Beverage' },
  { name: 'Hot Chocolate', unitPrice: 3.25, category: 'Beverage' },
];

// Sale form component
const SaleForm = ({
  sale,
  onSave,
  onCancel,
  saving,
}: {
  sale?: Sale;
  onSave: (data: SaleFormData) => void;
  onCancel: () => void;
  saving: boolean;
}) => {
  const [items, setItems] = useState<SaleItemFormData[]>(
    sale?.items.map(item => ({
      name: item.name,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      category: item.category,
    })) || [{ name: '', quantity: 1, unitPrice: 0, category: 'Coffee' }]
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm<SaleFormData>({
    resolver: zodResolver(saleSchema),
    defaultValues: {
      amount: sale?.amount || 0,
      paymentMethod: sale?.paymentMethod || 'cash',
      customerName: sale?.customerName || '',
      notes: sale?.notes || '',
    },
  });

  const watchedAmount = watch('amount');

  // Calculate total from items
  const calculatedTotal = useMemo(() => {
    return items.reduce((total, item) => total + (item.quantity * item.unitPrice), 0);
  }, [items]);

  // Update amount when items change
  React.useEffect(() => {
    setValue('amount', calculatedTotal);
  }, [calculatedTotal, setValue]);

  const addItem = () => {
    setItems([...items, { name: '', quantity: 1, unitPrice: 0, category: 'Coffee' }]);
  };

  const removeItem = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  const updateItem = (index: number, field: keyof SaleItemFormData, value: any) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    setItems(newItems);
  };

  const addMenuItem = (menuItem: typeof MENU_ITEMS[0]) => {
    setItems([...items, { ...menuItem, quantity: 1 }]);
  };

  const onSubmit = (data: SaleFormData) => {
    const saleData = {
      ...data,
      items: items.map(item => ({
        ...item,
        total: item.quantity * item.unitPrice,
      })),
    };
    onSave(saleData);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Quick Add Menu Items */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">Quick Add Items</label>
        <div className="grid grid-cols-2 gap-2">
          {MENU_ITEMS.map((item) => (
            <button
              key={item.name}
              type="button"
              onClick={() => addMenuItem(item)}
              className="text-left p-2 rounded-md border border-input hover:bg-muted transition-colors"
            >
              <div className="font-medium text-sm">{item.name}</div>
              <div className="text-xs text-muted-foreground">${item.unitPrice} - {item.category}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Items List */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-medium text-foreground">Items</label>
          <button
            type="button"
            onClick={addItem}
            className="text-sm text-primary hover:text-primary/80"
          >
            + Add Item
          </button>
        </div>
        <div className="space-y-2">
          {items.map((item, index) => (
            <div key={index} className="grid grid-cols-12 gap-2 items-end">
              <div className="col-span-4">
                <input
                  type="text"
                  placeholder="Item name"
                  value={item.name}
                  onChange={(e) => updateItem(index, 'name', e.target.value)}
                  className="w-full rounded-md border-input bg-background text-foreground shadow-sm focus:border-ring focus:ring-ring sm:text-sm"
                />
              </div>
              <div className="col-span-2">
                <input
                  type="number"
                  placeholder="Qty"
                  min="1"
                  value={item.quantity}
                  onChange={(e) => updateItem(index, 'quantity', parseInt(e.target.value) || 1)}
                  className="w-full rounded-md border-input bg-background text-foreground shadow-sm focus:border-ring focus:ring-ring sm:text-sm"
                />
              </div>
              <div className="col-span-2">
                <input
                  type="number"
                  placeholder="Price"
                  step="0.01"
                  min="0"
                  value={item.unitPrice}
                  onChange={(e) => updateItem(index, 'unitPrice', parseFloat(e.target.value) || 0)}
                  className="w-full rounded-md border-input bg-background text-foreground shadow-sm focus:border-ring focus:ring-ring sm:text-sm"
                />
              </div>
              <div className="col-span-2">
                <select
                  value={item.category}
                  onChange={(e) => updateItem(index, 'category', e.target.value)}
                  className="w-full rounded-md border-input bg-background text-foreground shadow-sm focus:border-ring focus:ring-ring sm:text-sm"
                >
                  <option value="Coffee">Coffee</option>
                  <option value="Food">Food</option>
                  <option value="Beverage">Beverage</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="col-span-1 text-sm font-medium text-foreground">
                ${(item.quantity * item.unitPrice).toFixed(2)}
              </div>
              <div className="col-span-1">
                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeItem(index)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <Trash className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Payment Method */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">Payment Method</label>
        <div className="grid grid-cols-4 gap-2">
          {[
            { value: 'cash', label: 'Cash', icon: Banknote },
            { value: 'card', label: 'Card', icon: CreditCard },
            { value: 'mobile', label: 'Mobile', icon: Smartphone },
            { value: 'other', label: 'Other', icon: Receipt },
          ].map(({ value, label, icon: Icon }) => (
            <label key={value} className="flex items-center space-x-2 cursor-pointer">
              <input
                type="radio"
                value={value}
                {...register('paymentMethod')}
                className="text-primary focus:ring-ring"
              />
              <Icon className="h-4 w-4" />
              <span className="text-sm">{label}</span>
            </label>
          ))}
        </div>
        {errors.paymentMethod && (
          <p className="mt-1 text-sm text-red-600">{errors.paymentMethod.message}</p>
        )}
      </div>

      {/* Customer Name */}
      <div>
        <label className="block text-sm font-medium text-foreground">Customer Name (Optional)</label>
        <input
          type="text"
          {...register('customerName')}
          className="mt-1 block w-full rounded-md border-input bg-background text-foreground shadow-sm focus:border-ring focus:ring-ring sm:text-sm"
          placeholder="Enter customer name"
        />
      </div>

      {/* Notes */}
      <div>
        <label className="block text-sm font-medium text-foreground">Notes (Optional)</label>
        <textarea
          {...register('notes')}
          rows={3}
          className="mt-1 block w-full rounded-md border-input bg-background text-foreground shadow-sm focus:border-ring focus:ring-ring sm:text-sm"
          placeholder="Add any notes about this sale"
        />
      </div>

      {/* Total Amount */}
      <div className="bg-muted p-4 rounded-lg">
        <div className="flex justify-between items-center">
          <span className="text-lg font-medium text-foreground">Total Amount:</span>
          <span className="text-2xl font-bold text-primary">${calculatedTotal.toFixed(2)}</span>
        </div>
      </div>

      {/* Form Actions */}
      <div className="flex justify-end space-x-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 rounded-md border border-input bg-background text-foreground hover:bg-muted focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving || items.length === 0}
          className="px-4 py-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:opacity-50"
        >
          {saving ? 'Saving...' : sale ? 'Update Sale' : 'Add Sale'}
        </button>
      </div>
    </form>
  );
};

// Main SalesManagement component
const SalesManagement: React.FC = () => {
  const [sales, setSales] = useState<Sale[]>([]);
  const [search, setSearch] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [editing, setEditing] = useState<Sale | undefined>(undefined);
  const [saving, setSaving] = useState(false);

  // Load sales data
  React.useEffect(() => {
    const loadSales = () => {
      try {
        const allSales = salesStorage.load();
        setSales(allSales);
      } catch (error) {
        console.error('Failed to load sales:', error);
      }
    };

    loadSales();
  }, []);

  // Filtered sales based on search
  const filteredSales = useMemo(() => {
    if (!search) return sales;
    const searchTerm = search.toLowerCase();
    return sales.filter(
      (sale) =>
        sale.customerName?.toLowerCase().includes(searchTerm) ||
        sale.items.some(item => item.name.toLowerCase().includes(searchTerm)) ||
        sale.paymentMethod.toLowerCase().includes(searchTerm) ||
        sale.notes?.toLowerCase().includes(searchTerm)
    );
  }, [sales, search]);

  // Event handlers
  const openAdd = () => {
    setEditing(undefined);
    setIsOpen(true);
  };

  const openEdit = (sale: Sale) => {
    setEditing(sale);
    setIsOpen(true);
  };

  const closeModal = () => {
    setIsOpen(false);
    setEditing(undefined);
  };

  const handleSave = async (data: SaleFormData) => {
    setSaving(true);
    try {
      if (editing) {
        // Update existing sale
        const updatedSale: Sale = {
          ...editing,
          ...data,
          items: data.items.map(item => ({
            ...item,
            total: item.quantity * item.unitPrice,
          })),
        };
        const updatedSales = sales.map(s => s.id === editing.id ? updatedSale : s);
        setSales(updatedSales);
        salesStorage.save(updatedSales);
      } else {
        // Add new sale
        const newSale = salesStorage.addSale({
          ...data,
          timestamp: new Date().toISOString(),
          items: data.items.map(item => ({
            ...item,
            total: item.quantity * item.unitPrice,
          })),
        });
        setSales([newSale, ...sales]);
      }
      closeModal();
    } catch (error) {
      console.error('Failed to save sale:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this sale?')) {
      const updatedSales = sales.filter(s => s.id !== id);
      setSales(updatedSales);
      salesStorage.save(updatedSales);
    }
  };

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getPaymentIcon = (method: string) => {
    switch (method) {
      case 'cash': return Banknote;
      case 'card': return CreditCard;
      case 'mobile': return Smartphone;
      default: return Receipt;
    }
  };

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Sales Management</h2>
            <p className="text-muted-foreground">Manage sales transactions and revenue data</p>
          </div>
          <div>
            <button
              onClick={openAdd}
              className="group inline-flex items-center justify-center px-5 py-2.5 rounded-lg text-sm font-semibold text-primary-foreground bg-primary hover:bg-primary/90 active:bg-primary/95 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-all duration-200 shadow-md"
            >
              <Plus className="h-5 w-5 mr-2 text-primary-foreground transition-transform duration-300 ease-in-out group-hover:scale-110 group-hover:translate-y-[-1px] group-hover:text-amber-300" />
              <span>Add Sale</span>
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <Search className="h-5 w-5 text-muted-foreground" />
          </div>
          <input
            type="text"
            className="block w-full rounded-md border-input pl-10 bg-background text-foreground shadow-sm focus:border-ring focus:ring-ring sm:text-sm"
            placeholder="Search sales by customer, items, payment method, or notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Sales Table */}
        <div className="bg-card rounded-lg shadow-md overflow-hidden">
          {filteredSales.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              {search ? 'No sales match your search.' : 'No sales found. Add your first sale to get started.'}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-border">
                <thead className="bg-muted">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Date & Time
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Customer
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Items
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Payment
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-card divide-y divide-border">
                  {filteredSales.map((sale) => {
                    const PaymentIcon = getPaymentIcon(sale.paymentMethod);
                    return (
                      <tr key={sale.id} className="hover:bg-muted/50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                          {formatDate(sale.timestamp)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                          {sale.customerName || 'Walk-in'}
                        </td>
                        <td className="px-6 py-4 text-sm text-muted-foreground">
                          <div className="max-w-xs">
                            {sale.items.map((item, index) => (
                              <div key={index} className="truncate">
                                {item.quantity}x {item.name}
                              </div>
                            ))}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <PaymentIcon className="h-4 w-4 text-muted-foreground mr-2" />
                            <span className="text-sm text-foreground capitalize">
                              {sale.paymentMethod}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-foreground">
                          ${sale.amount.toFixed(2)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => openEdit(sale)}
                              className="text-primary hover:text-primary/80"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(sale.id)}
                              className="text-red-600 hover:text-red-800"
                            >
                              <Trash className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Sale Modal */}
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
                <Dialog.Panel className="relative transform overflow-hidden rounded-lg bg-card px-4 pb-4 pt-5 text-left shadow-lg transition-all sm:my-8 sm:w-full sm:max-w-4xl sm:p-6">
                  <div>
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                      <DollarSign className="h-6 w-6 text-primary" />
                    </div>
                    <div className="mt-3 text-center sm:mt-5">
                      <Dialog.Title as="h3" className="text-base font-semibold leading-6 text-foreground">
                        {editing ? 'Edit Sale' : 'Add New Sale'}
                      </Dialog.Title>
                      <div className="mt-2">
                        <p className="text-sm text-muted-foreground">
                          {editing ? 'Update sale information' : 'Record a new sales transaction'}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-5 sm:mt-6">
                    <SaleForm
                      sale={editing}
                      onSave={handleSave}
                      onCancel={closeModal}
                      saving={saving}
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

export default SalesManagement;
