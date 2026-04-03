'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { fetchApi } from '@/lib/api';
import { ArrowLeft, Printer, Download, Package, Warehouse, Calendar, User } from 'lucide-react';
import { format } from 'date-fns';
import POApprovalFlow from '@/components/POApprovalFlow';

export default function PODetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [po, setPo] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchApi(`/purchase-orders/${id}`)
        .then(setPo)
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [id]);

  if (loading) return <div className="p-8 text-center text-slate-500">Loading order details...</div>;
  if (!po) return <div className="p-8 text-center text-slate-500">Order not found.</div>;

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      <div className="flex items-center justify-between">
        <button 
          onClick={() => router.back()}
          className="flex items-center text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Orders
        </button>
        <div className="flex gap-3">
          <button className="flex items-center px-3 py-1.5 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
            <Printer className="w-4 h-4 mr-2" />
            Print PO
          </button>
          <button className="flex items-center px-3 py-1.5 bg-slate-800 text-white rounded-lg text-sm font-medium hover:bg-slate-900 transition-colors shadow-sm">
            <Download className="w-4 h-4 mr-2" />
            Export PDF
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">{po.poNumber}</h1>
          <p className="text-slate-500 mt-1 flex items-center text-sm">
            Created on {format(new Date(po.createdAt), 'MMMM d, yyyy')} • {po.createdByUser?.firstName} {po.createdByUser?.lastName}
          </p>
        </div>
        <span className={`px-4 py-1.5 rounded-full text-sm font-bold uppercase tracking-wider ${
          po.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-700' : 
          po.status === 'SENT' ? 'bg-indigo-100 text-indigo-700' :
          'bg-amber-100 text-amber-700'
        }`}>
          {po.status.replace('_', ' ')}
        </span>
      </div>

      {/* NEW: Component from Logic Phase */}
      <POApprovalFlow 
        poId={po.id} 
        initialStatus={po.status} 
        onStatusChange={(newStatus) => setPo({...po, status: newStatus})} 
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200 font-bold text-slate-800">Order Items</div>
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-500 uppercase bg-white border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4">Item Details</th>
                  <th className="px-6 py-4 text-center">Qty</th>
                  <th className="px-6 py-4 text-right">Unit Price</th>
                  <th className="px-6 py-4 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {po.items.map((item: any) => (
                  <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-900">{item.product.name}</div>
                      <div className="text-xs text-slate-500 mt-0.5">SKU: {item.product.sku}</div>
                    </td>
                    <td className="px-6 py-4 text-center text-slate-700 font-medium">{item.quantity}</td>
                    <td className="px-6 py-4 text-right text-slate-600">${item.unitPrice.toFixed(2)}</td>
                    <td className="px-6 py-4 text-right font-bold text-slate-900">${item.lineTotal.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="p-6 bg-slate-50/50 flex justify-end">
              <div className="w-64 space-y-2">
                <div className="flex justify-between text-sm text-slate-500">
                  <span>Subtotal</span>
                  <span className="font-medium">${po.subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm text-slate-500">
                  <span>Tax (10%)</span>
                  <span className="font-medium">${po.tax.toLocaleString()}</span>
                </div>
                <div className="pt-2 border-t border-slate-200 flex justify-between text-lg font-bold text-slate-900">
                  <span>Grand Total</span>
                  <span>${po.total.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
            <div>
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center">
                <Truck className="w-3 h-3 mr-2" size={12} /> Supplier Information
              </h3>
              <div className="space-y-1">
                <p className="font-bold text-slate-800">{po.supplier.name}</p>
                <p className="text-sm text-slate-600">{po.supplier.contactPerson}</p>
                <p className="text-sm text-slate-600">{po.supplier.email}</p>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-100">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center">
                <Warehouse className="w-3 h-3 mr-2" size={12} /> Delivery Destination
              </h3>
              <div className="space-y-1">
                <p className="font-bold text-slate-800">{po.warehouse.name}</p>
                <p className="text-sm text-slate-600">{po.warehouse.location}</p>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-100">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center">
                <Calendar className="w-3 h-3 mr-2" size={12} /> Estimated Date
              </h3>
              <p className="font-bold text-slate-800">
                {po.expectedDeliveryDate ? format(new Date(po.expectedDeliveryDate), 'MMMM d, yyyy') : 'Not specified'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Minimal icons for local use
function Truck(props: any) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-5l-4-4h-3v10h1"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>; }
