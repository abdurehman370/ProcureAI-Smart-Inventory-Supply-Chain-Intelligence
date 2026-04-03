'use client';
import { useState } from 'react';
import { CheckCircle2, XCircle, Send, MessageSquare, Clock } from 'lucide-react';

interface POApprovalFlowProps {
  poId: string;
  initialStatus: string;
  onStatusChange: (newStatus: string) => void;
}

export default function POApprovalFlow({ poId, initialStatus, onStatusChange }: POApprovalFlowProps) {
  const [status, setStatus] = useState(initialStatus);
  const [isUpdating, setIsUpdating] = useState(false);

  const handleUpdate = async (newStatus: string) => {
    setIsUpdating(true);
    // Simulate API call to backend
    setTimeout(() => {
      setStatus(newStatus);
      onStatusChange(newStatus);
      setIsUpdating(false);
    }, 800);
  };

  if (status === 'RECEIVED' || status === 'CANCELLED') return null;

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden mb-6">
      <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
        <h3 className="font-bold text-slate-800 flex items-center">
          <Clock className="w-4 h-4 mr-2 text-indigo-500" />
          PO Approval Workflow
        </h3>
        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
          ID: {poId.substring(0, 8)}
        </span>
      </div>

      <div className="p-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex-1 space-y-2">
            <p className="text-sm font-medium text-slate-700">Current Lifecycle Status</p>
            <div className="flex items-center">
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                status === 'APPROVED' ? 'bg-emerald-100 text-emerald-700' : 
                status === 'REJECTED' ? 'bg-rose-100 text-rose-700' :
                'bg-amber-100 text-amber-700'
              }`}>
                {status.replace('_', ' ')}
              </span>
              <div className="mx-3 h-px w-8 bg-slate-200"></div>
              <p className="text-xs text-slate-500 italic">Last move: Approved by Sarah P. (2h ago)</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            {status === 'DRAFT' || status === 'PENDING_APPROVAL' ? (
              <>
                <button
                  onClick={() => handleUpdate('APPROVED')}
                  disabled={isUpdating}
                  className="flex items-center px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-lg transition-colors shadow-sm"
                >
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Approve Order
                </button>
                <button
                  onClick={() => handleUpdate('REJECTED')}
                  disabled={isUpdating}
                  className="flex items-center px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-sm font-bold rounded-lg transition-colors"
                >
                  <XCircle className="w-4 h-4 mr-2" />
                  Reject
                </button>
              </>
            ) : status === 'APPROVED' ? (
              <button
                onClick={() => handleUpdate('SENT')}
                disabled={isUpdating}
                className="flex items-center px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-lg transition-colors shadow-sm"
              >
                <Send className="w-4 h-4 mr-2" />
                Dispatch to Supplier
              </button>
            ) : (
              <div className="text-sm text-slate-500 flex items-center bg-slate-100 px-4 py-2 rounded-lg font-medium">
                <MessageSquare className="w-4 h-4 mr-2" />
                Order sent. Awaiting shipment from Supplier.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
