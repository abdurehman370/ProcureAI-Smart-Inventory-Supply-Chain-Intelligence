'use client';
import { useEffect, useState } from 'react';
import { fetchApi } from '@/lib/api';
import { 
  Bell, 
  AlertTriangle, 
  TrendingUp, 
  CheckCircle2, 
  Search, 
  Filter,
  ArrowRight,
  ShieldAlert,
  Clock,
  Trash2
} from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('ALL');
  const router = useRouter();

  useEffect(() => {
    loadAlerts();
  }, []);

  const loadAlerts = async () => {
    try {
      const data = await fetchApi('/alerts');
      setAlerts(data);
    } catch (e) {
      console.error('Failed to load alerts', e);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id: string) => {
    try {
      await fetchApi(`/alerts/${id}/read`, { method: 'PATCH' });
      setAlerts(alerts.map(a => a.id === id ? { ...a, isRead: true } : a));
    } catch (e) {
      console.error('Failed to mark alert as read');
    }
  };

  const filteredAlerts = alerts.filter(a => {
    const matchesSearch = a.message.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'ALL' || a.type === filterType;
    const matchesUnread = filterType === 'UNREAD' ? !a.isRead : true;
    return matchesSearch && (filterType === 'UNREAD' ? matchesUnread : matchesType);
  });

  const getPriorityColor = (severity: string) => {
    switch (severity) {
      case 'CRITICAL': return 'bg-rose-100 text-rose-700 border-rose-200';
      case 'HIGH': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'MEDIUM': return 'bg-amber-100 text-amber-700 border-amber-200';
      default: return 'bg-blue-100 text-blue-700 border-blue-200';
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'LOW_STOCK': return <AlertTriangle className="w-5 h-5 text-rose-500" />;
      case 'PRICE_ANOMALY': return <ShieldAlert className="w-5 h-5 text-amber-500" />;
      case 'LEAD_TIME': return <Clock className="w-5 h-5 text-blue-500" />;
      default: return <Bell className="w-5 h-5 text-slate-500" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center">
            <Bell className="mr-3 w-6 h-6 text-indigo-600" />
            Alerts Center
          </h1>
          <p className="text-sm text-slate-500 mt-1">Manage system notifications and AI insights</p>
        </div>
        <div className="flex items-center space-x-2">
          <button className="text-sm text-slate-600 hover:text-indigo-600 font-medium px-3 py-2">
            Mark all as read
          </button>
          <button className="bg-white border border-slate-200 text-slate-600 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors flex items-center shadow-sm">
            <Trash2 className="w-4 h-4 mr-2" />
            Clear historical
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text"
            placeholder="Search alerts by message or product..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400 mr-1" />
          <select 
            className="bg-slate-50 border border-slate-200 rounded-lg text-sm py-2 px-3 focus:ring-2 focus:ring-indigo-500 outline-none"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="ALL">All Severities</option>
            <option value="UNREAD">Unread Only</option>
            <option value="LOW_STOCK">Inventory Alerts</option>
            <option value="PRICE_ANOMALY">Pricing Alerts</option>
          </select>
        </div>
      </div>

      {/* Alerts List */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-400 animate-pulse font-medium">Synchronizing notifications...</div>
        ) : filteredAlerts.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8 text-slate-300" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">Clear Skies!</h3>
            <p className="text-slate-500">No active alerts match your current filters.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredAlerts.map((alert) => (
              <div 
                key={alert.id} 
                className={`p-6 flex items-start gap-4 hover:bg-slate-50 transition-colors group ${!alert.isRead ? 'bg-indigo-50/10' : ''}`}
              >
                <div className={`mt-1 p-2 rounded-xl border ${getPriorityColor(alert.severity || 'MEDIUM')}`}>
                  {getIcon(alert.type)}
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      {alert.type.replace('_', ' ')}
                    </span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full border uppercase ${getPriorityColor(alert.severity || 'MEDIUM')}`}>
                      {alert.severity || 'MEDIUM'}
                    </span>
                    {!alert.isRead && (
                      <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
                    )}
                  </div>
                  <p className={`text-slate-800 font-medium leading-relaxed ${!alert.isRead ? 'font-bold' : ''}`}>
                    {alert.message}
                  </p>
                  <p className="text-xs text-slate-400 mt-2 flex items-center">
                    <Clock className="w-3 h-3 mr-1" />
                    {new Date(alert.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center space-x-2">
                  {!alert.isRead && (
                    <button 
                      onClick={() => markAsRead(alert.id)}
                      className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-lg border border-transparent hover:border-slate-200 transition-all shadow-sm"
                      title="Mark as read"
                    >
                      <CheckCircle2 className="w-5 h-5" />
                    </button>
                  )}
                  <button className="p-2 text-slate-400 hover:text-rose-600 hover:bg-white rounded-lg border border-transparent hover:border-slate-200 transition-all opacity-0 group-hover:opacity-100">
                    <Trash2 className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={async () => {
                      if (!alert.isRead) await markAsRead(alert.id);
                      if (alert.type === 'LOW_STOCK') router.push('/dashboard/inventory');
                      else if (alert.type === 'PRICE_ANOMALY') router.push('/dashboard/analytics');
                      else router.push('/dashboard/purchase-orders');
                    }}
                    className="bg-indigo-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-indigo-700 transition-all flex items-center shadow-sm"
                  >
                    Investigate
                    <ArrowRight className="ml-1 w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
