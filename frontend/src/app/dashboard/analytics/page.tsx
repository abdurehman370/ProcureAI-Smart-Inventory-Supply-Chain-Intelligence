'use client';
import { useEffect, useState } from 'react';
import { fetchApi } from '@/lib/api';
import { 
  BrainCircuit, 
  TrendingUp, 
  ShieldAlert, 
  Calendar, 
  BarChart3, 
  Activity,
  Zap
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area,
  BarChart,
  Bar,
  Legend
} from 'recharts';

export default function AnalyticsPage() {
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(true);

  // Mock AI data to showcase the dashboard capabilities
  const demandData = [
    { name: 'W1', lastYear: 2400, forecast: 2500 },
    { name: 'W2', lastYear: 1398, forecast: 1600 },
    { name: 'W3', lastYear: 9800, forecast: 9900 },
    { name: 'W4', lastYear: 3908, forecast: 4200 },
    { name: 'W5', lastYear: 4800, forecast: 5100 },
    { name: 'W6', lastYear: 3800, forecast: 4000 },
    { name: 'W7', lastYear: 4300, forecast: 4600 },
  ];

  const priceTrends = [
    { period: '2025Q1', index: 100 },
    { period: '2025Q2', index: 105 },
    { period: '2025Q3', index: 102 },
    { period: '2025Q4', index: 110 },
    { period: '2026Q1', index: 118 }, // Anomaly detected
  ];

  useEffect(() => {
    setMounted(true);
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  if (!mounted) return null;

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center">
            <BrainCircuit className="mr-3 w-8 h-8 text-indigo-600" />
            Inventory Intelligence
          </h1>
          <p className="text-slate-500 mt-1 font-medium">AI-driven forecasting and anomaly detection suite</p>
        </div>
        <div className="flex items-center space-x-3 bg-indigo-50 border border-indigo-100 p-2 rounded-xl">
          <Calendar className="w-5 h-5 text-indigo-600 ml-2" />
          <span className="text-sm font-bold text-indigo-700 pr-3">Forecasting Range: Next 30 Days</span>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1,2,3].map(i => (
            <div key={i} className="h-32 bg-slate-100 rounded-2xl animate-pulse"></div>
          ))}
        </div>
      ) : (
        <>
          {/* Top Insights Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-medium">
            <div className="bg-gradient-to-br from-indigo-600 to-indigo-700 p-6 rounded-3xl shadow-xl shadow-indigo-200 text-white relative overflow-hidden group">
              <Zap className="absolute -right-4 -bottom-4 w-32 h-32 opacity-10 group-hover:scale-110 transition-transform" />
              <p className="text-indigo-100 text-sm font-semibold uppercase tracking-wider mb-2">Demand Forecast</p>
              <h3 className="text-3xl font-bold mb-4">+14.2%</h3>
              <p className="text-indigo-200 text-sm leading-relaxed">
                Projected increase in Electronics category demand for the upcoming quarter based on historical patterns.
              </p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden group">
              <ShieldAlert className="absolute -right-4 -bottom-4 w-32 h-32 text-rose-500 opacity-5 group-hover:scale-110 transition-transform" />
              <p className="text-slate-500 text-sm font-semibold uppercase tracking-wider mb-2">Price Anomalies</p>
              <h3 className="text-3xl font-bold text-rose-600 mb-4 px-2 bg-rose-50 rounded-lg inline-block">3 Detected</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Detected irregular price fluctuations from 2 core suppliers. Investigation recommended for PO-2026-004.
              </p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <BarChart3 className="text-emerald-600 mb-2 w-6 h-6" />
              <p className="text-slate-500 text-sm font-semibold uppercase tracking-wider mb-2">Optimized Capital</p>
              <h3 className="text-3xl font-bold text-emerald-600 mb-4">$12.4k Saved</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Estimated savings through automated bulk procurement recommendations during price dips.
              </p>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-4">
            {/* Demand Chart */}
            <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-lg shadow-slate-100">
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h3 className="text-xl font-bold text-slate-800">Supply-Demand Matrix</h3>
                  <p className="text-sm text-slate-500">Historical vs AI Forecast</p>
                </div>
                <TrendingUp className="w-6 h-6 text-indigo-500" />
              </div>
              <div className="h-80 w-full min-h-[300px]">
                <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                  <AreaChart data={demandData}>
                    <defs>
                      <linearGradient id="colorLast" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#94a3b8" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#94a3b8" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorForecast" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                    <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                    <Legend />
                    <Area type="monotone" dataKey="lastYear" stroke="#94a3b8" fillOpacity={1} fill="url(#colorLast)" strokeDasharray="5 5" name="Previous Cycle" />
                    <Area type="monotone" dataKey="forecast" stroke="#6366f1" strokeWidth={4} fillOpacity={1} fill="url(#colorForecast)" name="AI Forecast" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Price Trend Chart */}
            <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-lg shadow-slate-100">
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h3 className="text-xl font-bold text-slate-800">Global Pricing Index</h3>
                  <p className="text-sm text-slate-500">Market fluctuation vs Supplier pricing</p>
                </div>
                <Activity className="w-6 h-6 text-emerald-500" />
              </div>
              <div className="h-80 w-full min-h-[300px]">
                <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                  <BarChart data={priceTrends}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="period" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                    <Tooltip 
                      cursor={{fill: '#f8fafc'}}
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} 
                    />
                    <Bar 
                      dataKey="index" 
                      fill="#6366f1" 
                      radius={[10, 10, 0, 0]} 
                      barSize={40}
                      name="Pricing Index"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
