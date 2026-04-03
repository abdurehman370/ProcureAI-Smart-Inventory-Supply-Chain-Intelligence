'use client';
import { useEffect, useState } from 'react';
import { fetchApi } from '@/lib/api';
import { RefreshCw, Plus } from 'lucide-react';
import AdjustStockModal from '@/components/modals/AdjustStockModal';

export default function InventoryPage() {
  const [levels, setLevels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const loadInventory = () => {
    setLoading(true);
    fetchApi('/inventory')
      .then(setLevels)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadInventory();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Inventory Status</h1>
          <p className="text-sm text-slate-500">Real-time stock across all warehouses</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          Adjust Stock
        </button>
      </div>

      <AdjustStockModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={loadInventory} 
      />

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-500 uppercase text-xs border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 font-medium">Product</th>
              <th className="px-6 py-4 font-medium">Warehouse</th>
              <th className="px-6 py-4 font-medium">System Qty</th>
              <th className="px-6 py-4 font-medium text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr><td colSpan={4} className="p-8 text-center text-slate-500">Loading...</td></tr>
            ) : levels.length === 0 ? (
              <tr><td colSpan={4} className="p-8 text-center text-slate-500">No inventory.</td></tr>
            ) : (
              levels.map(lvl => {
                const isLowStock = lvl.quantity <= lvl.product.reorderThreshold;
                return (
                  <tr key={lvl.id} className="hover:bg-slate-50/50">
                    <td className="px-6 py-4 font-medium text-slate-900 border-l-4 border-transparent">
                      <div>{lvl.product.name}</div>
                      <div className="text-xs text-slate-500 mt-1">{lvl.product.sku}</div>
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      <div>{lvl.warehouse.name}</div>
                      <div className="text-xs text-slate-400">{lvl.warehouse.location || 'Unknown'}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`font-bold ${isLowStock ? 'text-rose-600' : 'text-slate-700'}`}>
                        {lvl.quantity} {lvl.product.unitOfMeasure}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {isLowStock ? (
                        <span className="inline-flex items-center px-2.5 py-1 text-xs font-medium bg-rose-100 text-rose-700 rounded-full">
                          Low Stock
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-1 text-xs font-medium bg-emerald-100 text-emerald-700 rounded-full">
                          Healthy
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
