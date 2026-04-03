'use client';
import { useEffect, useState } from 'react';
import { fetchApi } from '@/lib/api';
import { FileText, MoreHorizontal, Plus } from 'lucide-react';
import { format } from 'date-fns';
import CreatePOModal from '@/components/modals/CreatePOModal';

export default function PurchaseOrdersPage() {
  const [pos, setPos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const loadPOs = () => {
    setLoading(true);
    fetchApi('/purchase-orders')
      .then(setPos)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPOs();
  }, []);

  const getStatusBadge = (status: string) => {
    const map: any = {
      APPROVED: 'bg-emerald-100 text-emerald-700',
      DRAFT: 'bg-slate-100 text-slate-600',
      PENDING_APPROVAL: 'bg-amber-100 text-amber-700',
      SENT: 'bg-indigo-100 text-indigo-700',
      RECEIVED: 'bg-blue-100 text-blue-700',
      PARTIALLY_RECEIVED: 'bg-sky-100 text-sky-700',
      DELAYED: 'bg-rose-100 text-rose-700',
      CANCELLED: 'bg-slate-200 text-slate-800'
    };
    return map[status] || 'bg-slate-100 text-slate-700';
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Purchase Orders</h1>
          <p className="text-sm text-slate-500">Track and manage procurement workflows</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all flex items-center"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create PO
        </button>
      </div>

      <CreatePOModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={loadPOs} 
      />

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-500 uppercase text-xs border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 font-medium">PO Number</th>
              <th className="px-6 py-4 font-medium">Date</th>
              <th className="px-6 py-4 font-medium">Supplier</th>
              <th className="px-6 py-4 font-medium">Assignee</th>
              <th className="px-6 py-4 font-medium">Total</th>
              <th className="px-6 py-4 font-medium">Status</th>
              <th className="px-6 py-4 font-medium"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr><td colSpan={7} className="p-8 text-center text-slate-500">Loading purchase orders...</td></tr>
            ) : pos.length === 0 ? (
              <tr><td colSpan={7} className="p-8 text-center text-slate-500">No purchase orders found.</td></tr>
            ) : (
              pos.map(po => (
                <tr key={po.id} className="hover:bg-slate-50/50 cursor-pointer">
                  <td className="px-6 py-4 font-bold text-indigo-600 border-l-4 border-transparent hover:border-indigo-500 transition-colors">
                    {po.poNumber}
                  </td>
                  <td className="px-6 py-4 text-slate-600">
                    {format(new Date(po.createdAt), 'MMM d, yyyy')}
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-medium text-slate-800">{po.supplier.name}</span>
                  </td>
                  <td className="px-6 py-4 text-slate-600">
                    {po.createdByUser?.firstName} {po.createdByUser?.lastName}
                  </td>
                  <td className="px-6 py-4 font-medium text-slate-900">
                    ${po.total.toLocaleString()}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2.5 py-1 text-xs font-bold rounded-full ${getStatusBadge(po.status)}`}>
                      {po.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-slate-400 hover:text-slate-600 p-1 rounded hover:bg-slate-100">
                      <MoreHorizontal className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
