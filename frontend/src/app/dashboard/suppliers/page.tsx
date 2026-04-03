'use client';
import { useEffect, useState } from 'react';
import { fetchApi } from '@/lib/api';
import { User, Mail, Phone, Clock, Star, Plus, ShieldAlert, CheckCircle } from 'lucide-react';
import AddSupplierModal from '@/components/modals/AddSupplierModal';

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const loadSuppliers = () => {
    setLoading(true);
    fetchApi('/suppliers')
      .then(setSuppliers)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  const toggleSupplierStatus = async (id: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
      await fetchApi(`/suppliers/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus })
      });
      loadSuppliers();
    } catch (e) {
      console.error('Failed to update supplier status');
    }
  };

  useEffect(() => {
    loadSuppliers();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Supplier Directory</h1>
          <p className="text-sm text-slate-500">Manage vendor relationships and procurement contacts</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Supplier
        </button>
      </div>

      <AddSupplierModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={loadSuppliers} 
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full p-12 text-center text-slate-500">Loading directory...</div>
        ) : suppliers.length === 0 ? (
          <div className="col-span-full p-12 text-center text-slate-500 bg-white rounded-xl shadow-sm border border-slate-200">
            No suppliers found.
          </div>
        ) : (
          suppliers.map(s => (
            <div key={s.id} className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 font-bold text-lg">
                      {s.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800 text-lg">{s.name}</h3>
                      <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full font-medium inline-block mt-1">
                        {s.code}
                      </span>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                    s.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                  }`}>
                    {s.status}
                  </span>
                </div>

                <div className="space-y-3 mt-6">
                  <div className="flex items-center text-sm text-slate-600">
                    <User className="w-4 h-4 mr-3 text-slate-400" />
                    {s.contactPerson || 'No contact'}
                  </div>
                  <div className="flex items-center text-sm text-slate-600">
                    <Mail className="w-4 h-4 mr-3 text-slate-400" />
                    {s.email || 'No email'}
                  </div>
                  <div className="flex items-center text-sm text-slate-600">
                    <Phone className="w-4 h-4 mr-3 text-slate-400" />
                    {s.phone || 'No phone'}
                  </div>
                </div>
              </div>
              
              <div className="mt-auto bg-slate-50 border-t border-slate-100 p-4 flex justify-between items-center text-sm">
                <div className="flex items-center text-slate-600 font-medium">
                  <Clock className="w-4 h-4 mr-1.5 text-indigo-500" />
                  {s.leadTimeDays}d Lead Time
                </div>
                <div className="flex items-center font-bold text-amber-500">
                  <Star className="w-4 h-4 mr-1 fill-amber-500 text-amber-500" />
                  {s.rating.toFixed(1)}
                </div>
              </div>

              <div className="p-4 pt-0 bg-slate-50 flex gap-2">
                <button 
                  onClick={() => toggleSupplierStatus(s.id, s.status)}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors border ${
                    s.status === 'ACTIVE' 
                      ? 'bg-rose-50 border-rose-100 text-rose-600 hover:bg-rose-100' 
                      : 'bg-emerald-50 border-emerald-100 text-emerald-600 hover:bg-emerald-100'
                  }`}
                >
                  {s.status === 'ACTIVE' ? (
                    <>
                      <ShieldAlert className="w-3.5 h-3.5" />
                      Flag / Deactivate
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-3.5 h-3.5" />
                      Reactivate
                    </>
                  )}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
