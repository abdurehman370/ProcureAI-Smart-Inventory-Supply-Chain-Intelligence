'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { fetchApi } from '@/lib/api';
import { Package, Truck, FileText, AlertTriangle, TrendingUp, TrendingDown, Download } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import AnalyticsSummary from '@/components/AnalyticsSummary';

export default function DashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState({
    products: 0,
    suppliers: 0,
    openPOs: 0,
  });
  const [mounted, setMounted] = useState(false);

  const dummyChartData = [
    { name: 'Jan', spend: 4000 },
    { name: 'Feb', spend: 3000 },
    { name: 'Mar', spend: 2000 },
    { name: 'Apr', spend: 2780 },
    { name: 'May', spend: 1890 },
    { name: 'Jun', spend: 2390 },
    { name: 'Jul', spend: 3490 },
  ];

  useEffect(() => {
    setMounted(true);
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (!token && typeof window !== 'undefined') {
      router.push('/login');
      return;
    }

    // We fetch counts to build real KPI indicators
    const loadStats = async () => {
      try {
        const [prodRes, suppRes, poRes] = await Promise.all([
          fetchApi('/products'),
          fetchApi('/suppliers'),
          fetchApi('/purchase-orders')
        ]);
        
        setStats({
          products: prodRes.length || 0,
          suppliers: suppRes.length || 0,
          openPOs: poRes.filter((po: any) => po.status !== 'RECEIVED' && po.status !== 'CANCELLED').length || 0,
        });
      } catch (e) {
        console.error('Failed to load dashboard stats', e);
      }
    };
    loadStats();
  }, [router]);

  const downloadReport = () => {
    const csvContent = 
      "Category,Value,Trend\n" +
      `Total Products,${stats.products},+12%\n` +
      `Active Suppliers,${stats.suppliers},+2 new\n` +
      `Open POs,${stats.openPOs},-2 delayed\n` +
      "Low Stock Alerts,4,Requires Attention";
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('hidden', '');
    a.setAttribute('href', url);
    a.setAttribute('download', 'System_Status_Report.csv');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  if (!mounted) return null;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">System Overview</h1>
        <button 
          onClick={downloadReport}
          className="bg-white border border-slate-200 text-slate-700 px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-slate-50 transition-all flex items-center gap-2 shadow-sm active:scale-95"
        >
          <Download className="w-4 h-4" />
          Download Report
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500 mb-1">Total Products</p>
            <h3 className="text-3xl font-bold text-slate-800">{stats.products}</h3>
            <p className="text-xs text-emerald-600 mt-2 flex items-center font-medium">
              <TrendingUp className="w-3 h-3 mr-1" /> +12% from last month
            </p>
          </div>
          <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
            <Package className="w-6 h-6" />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500 mb-1">Active Suppliers</p>
            <h3 className="text-3xl font-bold text-slate-800">{stats.suppliers}</h3>
            <p className="text-xs text-emerald-600 mt-2 flex items-center font-medium">
              <TrendingUp className="w-3 h-3 mr-1" /> +2 new this week
            </p>
          </div>
          <div className="w-12 h-12 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">
            <Truck className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500 mb-1">Open Purchase Orders</p>
            <h3 className="text-3xl font-bold text-slate-800">{stats.openPOs}</h3>
            <p className="text-xs text-rose-600 mt-2 flex items-center font-medium">
              <TrendingDown className="w-3 h-3 mr-1" /> 2 delayed
            </p>
          </div>
          <div className="w-12 h-12 rounded-full bg-violet-50 flex items-center justify-center text-violet-600">
            <FileText className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-rose-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-rose-500 mb-1">Low Stock Alerts</p>
            <h3 className="text-3xl font-bold text-slate-800">4</h3>
            <p className="text-xs text-slate-500 mt-2 font-medium">Requires attention</p>
          </div>
          <div className="w-12 h-12 rounded-full bg-rose-50 flex items-center justify-center text-rose-600 animate-pulse">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Charts & Graphs Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm lg:col-span-2">
          <div className="mb-4">
            <h3 className="text-lg font-bold text-slate-800">Procurement Spend Trend</h3>
            <p className="text-sm text-slate-500">Monthly breakdown of executed purchase orders</p>
          </div>
          <div className="h-80 w-full min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
              <AreaChart data={dummyChartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dx={-10} tickFormatter={(v) => `$${v}`} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: any) => [`$${value}`, 'Spend']}
                />
                <Area type="monotone" dataKey="spend" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorSpend)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-1">
          <AnalyticsSummary showTitle={false} />
        </div>
      </div>
    </div>
  );
}
