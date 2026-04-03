'use client';
import { useState, useEffect } from 'react';
import { TrendingUp, Activity, BarChart2, Shield } from 'lucide-react';

interface AnalyticsSummaryProps {
  showTitle?: boolean;
}

export default function AnalyticsSummary({ showTitle = true }: AnalyticsSummaryProps) {
  const [forecast, setForecast] = useState<any>(null);
  const [anomaly, setAnomaly] = useState<any>(null);

  useEffect(() => {
    // In a real app, this would fetch from our Node backend which calls Python
    // We'll simulate the response for the demo
    setTimeout(() => {
      setForecast({
        forecast_7_days: 120,
        forecast_30_days: 540,
        reorder_recommendation: 250,
      });
      setAnomaly({
        anomaly_detected: true,
        level: 'HIGH',
        message: 'Unusual 15% price spike detected from Supplier B on SKU: ELEC-1002',
      });
    }, 1000);
  }, []);

  return (
    <div className="space-y-4">
      {/* Demand Forecast Card */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm transition-all hover:shadow-md">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600 mr-3">
              <TrendingUp className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-800">Demand Forecast</h3>
          </div>
          <span className="text-xs font-semibold px-2 py-1 bg-indigo-100 text-indigo-700 rounded-lg uppercase tracking-wider">AI Insight</span>
        </div>
        
        {forecast ? (
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-slate-50 rounded-lg">
              <p className="text-xs text-slate-500 mb-1 font-medium">Next 7 Days</p>
              <p className="text-xl font-bold text-slate-900">{forecast.forecast_7_days} units</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <p className="text-xs text-slate-500 mb-1 font-medium">Next 30 Days</p>
              <p className="text-xl font-bold text-slate-900">{forecast.forecast_30_days} units</p>
            </div>
            <div className="col-span-2 p-3 bg-emerald-50 border border-emerald-100 rounded-lg flex items-center">
              <BarChart2 className="w-4 h-4 text-emerald-600 mr-2" />
              <p className="text-sm text-emerald-800 font-medium">
                Recommendation: Reorder <span className="font-bold">{forecast.reorder_recommendation} units</span> by Friday.
              </p>
            </div>
          </div>
        ) : (
          <div className="h-24 flex items-center justify-center text-slate-400 italic">Calculating predictions...</div>
        )}
      </div>

      {/* Anomaly Detection Card */}
      {anomaly && anomaly.anomaly_detected && (
        <div className="bg-white p-5 rounded-xl border border-rose-200 shadow-sm bg-rose-50/20">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center">
              <div className="p-2 bg-rose-50 rounded-lg text-rose-600 mr-3">
                <Shield className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-800">Anomaly Detection</h3>
            </div>
            <span className="text-xs font-bold px-2 py-1 bg-rose-100 text-rose-700 rounded-lg uppercase">Critical</span>
          </div>
          <div className="flex items-start">
            <div className="mt-1 flex-shrink-0">
              <Activity className="w-4 h-4 text-rose-500" />
            </div>
            <p className="ml-3 text-sm text-slate-700 leading-relaxed font-medium">
              {anomaly.message}
            </p>
          </div>
          <div className="mt-4 flex gap-2">
            <button className="flex-1 py-1.5 px-3 bg-white border border-rose-200 text-rose-600 text-xs font-bold rounded-lg hover:bg-rose-50 transition-colors">
              Investigate
            </button>
            <button className="flex-1 py-1.5 px-3 bg-rose-600 text-white text-xs font-bold rounded-lg hover:bg-rose-700 transition-colors shadow-sm shadow-rose-200">
              Flag Supplier
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
