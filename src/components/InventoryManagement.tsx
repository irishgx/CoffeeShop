// src/components/InventoryManagement.tsx
import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Package, AlertTriangle, CheckCircle } from 'lucide-react';
import { inventoryStorage, getLowStockItems, type InventoryItem, type LowStockItem } from '../utils/inventoryStorage';
import { Transition, Dialog } from '@headlessui/react';
import { Fragment } from 'react';

interface InventoryManagementProps {
  className?: string;
}

const InventoryManagement: React.FC<InventoryManagementProps> = ({ className = '' }) => {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [lowStockItems, setLowStockItems] = useState<LowStockItem[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');

  // Load inventory data
  useEffect(() => {
    const loadInventory = () => {
      const items = inventoryStorage.load();
      setInventory(items);
      setLowStockItems(getLowStockItems(items));
    };
    loadInventory();
  }, []);

  // Filter inventory items
  const filteredItems = inventory.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || item.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  // Get unique categories
  const categories = Array.from(new Set(inventory.map(item => item.category)));

  // Handle add/edit item
  const handleSaveItem = (itemData: Partial<InventoryItem>) => {
    if (editingItem) {
      // Update existing item
      const updated = inventoryStorage.updateItem(editingItem.id, itemData);
      if (updated) {
        setInventory(inventoryStorage.load());
        setLowStockItems(getLowStockItems(inventoryStorage.load()));
      }
    } else {
      // Add new item
      const newItem = inventoryStorage.addItem(itemData as Omit<InventoryItem, 'id' | 'lastUpdated'>);
      setInventory(inventoryStorage.load());
      setLowStockItems(getLowStockItems(inventoryStorage.load()));
    }
    setIsModalOpen(false);
    setEditingItem(null);
  };

  // Handle delete item
  const handleDeleteItem = (id: string) => {
    if (window.confirm('Are you sure you want to delete this inventory item?')) {
      inventoryStorage.deleteItem(id);
      setInventory(inventoryStorage.load());
      setLowStockItems(getLowStockItems(inventoryStorage.load()));
    }
  };

  // Handle edit item
  const handleEditItem = (item: InventoryItem) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  // Handle add new item
  const handleAddItem = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  // Get urgency color
  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'critical': return 'text-red-600 bg-red-50';
      case 'high': return 'text-orange-600 bg-orange-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      case 'low': return 'text-green-600 bg-green-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Inventory Management</h2>
          <p className="text-muted-foreground">Manage your coffee shop inventory and track low stock items</p>
        </div>
        
        <button
          onClick={handleAddItem}
          className="group inline-flex items-center justify-center px-5 py-2.5 rounded-lg text-sm font-semibold text-primary-foreground bg-primary hover:bg-primary/90 active:bg-primary/95 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-all duration-200 shadow-md"
        >
          <Plus className="h-5 w-5 mr-2 text-primary-foreground transition-transform duration-300 ease-in-out group-hover:scale-110 group-hover:translate-y-[-1px] group-hover:text-amber-300" />
          <span>Add Item</span>
        </button>
      </div>

      {/* Low Stock Alert */}
      {lowStockItems.length > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertTriangle className="h-5 w-5 text-orange-600 mr-2" />
            <h3 className="text-sm font-medium text-orange-800">
              {lowStockItems.length} item{lowStockItems.length !== 1 ? 's' : ''} need{lowStockItems.length === 1 ? 's' : ''} restocking
            </h3>
          </div>
          <div className="mt-2 text-sm text-orange-700">
            <ul className="list-disc list-inside space-y-1">
              {lowStockItems.slice(0, 3).map(item => (
                <li key={item.id}>
                  {item.name} - {item.currentStock} {item.unit} remaining
                </li>
              ))}
              {lowStockItems.length > 3 && (
                <li>...and {lowStockItems.length - 3} more</li>
              )}
            </ul>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Search inventory..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-md border-input bg-background text-foreground shadow-sm focus:border-ring focus:ring-ring sm:text-sm"
          />
        </div>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="px-4 py-2 rounded-md border-input bg-background text-foreground shadow-sm focus:border-ring focus:ring-ring sm:text-sm"
        >
          <option value="all">All Categories</option>
          {categories.map(category => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>
      </div>

      {/* Inventory Table */}
      <div className="bg-card rounded-lg shadow-md border-input overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y border-border">
            <thead className="bg-muted">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Item</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Current Stock</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Min Stock</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-card divide-y border-border">
              {filteredItems.map((item) => {
                const isLowStock = item.currentStock <= item.minStock;
                const stockPercentage = (item.currentStock / item.maxStock) * 100;
                
                return (
                  <tr key={item.id} className="hover:bg-muted">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <Package className="h-5 w-5 text-muted-foreground mr-3" />
                        <div>
                          <div className="text-sm font-medium text-card-foreground">{item.name}</div>
                          <div className="text-sm text-muted-foreground">{item.unit}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-card-foreground">{item.category}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-card-foreground">{item.currentStock}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-card-foreground">{item.minStock}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {isLowStock ? (
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                            Low Stock
                          </span>
                        ) : (
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            In Stock
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEditItem(item)}
                          className="text-primary hover:text-primary/80 transition-colors"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteItem(item.id)}
                          className="text-red-600 hover:text-red-800 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Item Modal */}
      <Transition.Root show={isModalOpen} as={Fragment}>
        <Dialog as="div" className="relative z-10" onClose={() => setIsModalOpen(false)}>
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
                <Dialog.Panel className="relative transform overflow-hidden rounded-lg bg-card text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg">
                  <div className="bg-card px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                    <div className="sm:flex sm:items-start">
                      <div className="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 sm:mx-0 sm:h-10 sm:w-10">
                        <Package className="h-6 w-6 text-primary" />
                      </div>
                      <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                        <Dialog.Title as="h3" className="text-lg font-medium text-card-foreground">
                          {editingItem ? 'Edit Inventory Item' : 'Add New Inventory Item'}
                        </Dialog.Title>
                        <div className="mt-2">
                          <p className="text-sm text-muted-foreground">
                            {editingItem ? 'Update the inventory item details below.' : 'Enter the details for the new inventory item.'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Form will go here - simplified for now */}
                  <div className="bg-card px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                    <button
                      type="button"
                      className="mt-3 inline-flex w-full justify-center rounded-md bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 sm:mt-0 sm:w-auto"
                      onClick={() => setIsModalOpen(false)}
                    >
                      {editingItem ? 'Update Item' : 'Add Item'}
                    </button>
                    <button
                      type="button"
                      className="mt-3 inline-flex w-full justify-center rounded-md bg-card px-3 py-2 text-sm font-semibold text-card-foreground shadow-sm ring-1 ring-inset ring-border hover:bg-muted sm:mt-0 sm:w-auto sm:mr-3"
                      onClick={() => setIsModalOpen(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition.Root>
    </div>
  );
};

export default InventoryManagement;
