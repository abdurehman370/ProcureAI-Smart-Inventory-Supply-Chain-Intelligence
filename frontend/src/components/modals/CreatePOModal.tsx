'use client';
import { useState, useEffect } from 'react';
import { fetchApi } from '@/lib/api';
import Modal from '../Modal';
import { Loader2, Plus, Trash2, ShoppingCart } from 'lucide-react';

interface CreatePOModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function CreatePOModal({ isOpen, onClose, onSuccess }: CreatePOModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [warehouses, setWarehouses] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  
  const [formData, setFormData] = useState({
    supplierId: '',
    warehouseId: '',
    expectedDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    items: [{ productId: '', quantity: 1, unitPrice: 0 }],
  });

  useEffect(() => {
    if (isOpen) {
      Promise.all([
        fetchApi('/suppliers'),
        fetchApi('/warehouses'),
        fetchApi('/products'),
      ]).then(([s, w, p]) => {
        setSuppliers(s);
        setWarehouses(w);
        setProducts(p);
        if (s.length > 0) setFormData(prev => ({ ...prev, supplierId: s[0].id }));
        if (w.length > 0) setFormData(prev => ({ ...prev, warehouseId: w[0].id }));
      }).catch(console.error);
    }
  }, [isOpen]);

  const addItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { productId: '', quantity: 1, unitPrice: 0 }]
    });
  };

  const removeItem = (index: number) => {
    const newItems = [...formData.items];
    newItems.splice(index, 1);
    setFormData({ ...formData, items: newItems });
  };

  const updateItem = (index: number, field: string, value: any) => {
    const newItems = [...formData.items];
    newItems[index] = { ...newItems[index], [field]: value };
    setFormData({ ...formData, items: newItems });
  };

  const calculateTotal = () => {
    return formData.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.items.some(i => !i.productId)) {
        setError('All items must have a product selected');
        return;
    }
    setLoading(true);
    setError('');
    
    try {
      await fetchApi('/purchase-orders', {
        method: 'POST',
        body: JSON.stringify({
          ...formData,
          total: calculateTotal(),
        }),
      });
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to create purchase order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Purchase Order">
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="p-3 bg-rose-50 text-rose-600 text-sm font-medium rounded-lg border border-rose-100">
            {error}
          </div>
        )}
        
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Target Supplier</label>
            <select
              required
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              value={formData.supplierId}
              onChange={(e) => setFormData({ ...formData, supplierId: e.target.value })}
            >
              <option value="">Select supplier...</option>
              {suppliers.map(s => (
                <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Delivery Warehouse</label>
            <select
              required
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              value={formData.warehouseId}
              onChange={(e) => setFormData({ ...formData, warehouseId: e.target.value })}
            >
              <option value="">Select warehouse...</option>
              {warehouses.map(w => (
                <option key={w.id} value={w.id}>{w.name} - {w.location}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Expected Delivery Date</label>
          <input
            type="date"
            required
            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            value={formData.expectedDate}
            onChange={(e) => setFormData({ ...formData, expectedDate: e.target.value })}
          />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Order Items</label>
            <button 
              type="button" 
              onClick={addItem}
              className="text-xs bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 hover:bg-indigo-100 transition-colors"
            >
              <Plus className="w-3 h-3" /> Add Item
            </button>
          </div>

          <div className="space-y-3 max-h-48 overflow-y-auto p-1">
            {formData.items.map((item, index) => (
              <div key={index} className="flex gap-3 items-end bg-slate-50 p-3 rounded-xl border border-slate-100">
                <div className="flex-1 space-y-1">
                  <select
                    required
                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                    value={item.productId}
                    onChange={(e) => updateItem(index, 'productId', e.target.value)}
                  >
                    <option value="">Select Product...</option>
                    {products.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <div className="w-24 space-y-1">
                  <input
                    type="number"
                    min="1"
                    placeholder="Qty"
                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                    value={item.quantity}
                    onChange={(e) => updateItem(index, 'quantity', parseInt(e.target.value))}
                  />
                </div>
                <div className="w-28 space-y-1">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Price"
                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                    value={item.unitPrice}
                    onChange={(e) => updateItem(index, 'unitPrice', parseFloat(e.target.value))}
                  />
                </div>
                {formData.items.length > 1 && (
                  <button 
                    type="button" 
                    onClick={() => removeItem(index)}
                    className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-900 rounded-2xl p-6 text-white flex justify-between items-center">
            <div>
                <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-1">Estimated Total</p>
                <h4 className="text-2xl font-black">${calculateTotal().toLocaleString()}</h4>
            </div>
            <div className="text-right">
                <p className="text-slate-400 text-xs font-bold mb-1">{formData.items.length} Total Items</p>
                <div className="flex gap-1">
                    {[1,2,3,4].map(i => <div key={i} className={`h-1.5 w-4 rounded-full ${i <= formData.items.length ? 'bg-indigo-500' : 'bg-slate-700'}`}></div>)}
                </div>
            </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 px-4 bg-white border border-slate-200 text-slate-600 text-sm font-bold rounded-xl hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 py-3 px-4 bg-indigo-600 text-white text-sm font-bold rounded-xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShoppingCart className="w-4 h-4" />}
            Confirm Order
          </button>
        </div>
      </form>
    </Modal>
  );
}
