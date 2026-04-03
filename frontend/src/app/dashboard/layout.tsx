'use client';
import { ReactNode, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import { logout, fetchApi } from '@/lib/api';
import { Bell, Search, User } from 'lucide-react';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [unreadAlerts, setUnreadAlerts] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    
    if (!token || !storedUser) {
      if (typeof window !== 'undefined') {
        router.push('/login');
      }
    } else {
      setUser(JSON.parse(storedUser));
      // Fetch alerts
      fetchApi('/alerts').then(alerts => {
        setUnreadAlerts(alerts.filter((a: any) => !a.isRead).length);
      }).catch(() => {});
    }
  }, [router]);

  if (!mounted || !user) return <div className="min-h-screen bg-slate-50 flex items-center justify-center">Loading session...</div>;

  return (
    <div className="min-h-screen flex bg-slate-50 relative overflow-hidden">
      {/* Sidebar */}
      <Sidebar user={user} open={sidebarOpen} setOpen={setSidebarOpen} />

      {/* Main Wrapper */}
      <div className={`flex flex-col flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-20'}`}>
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 z-10">
          <div className="flex items-center">
            <Search className="w-5 h-5 text-slate-400 mr-2" />
            <input 
              type="text" 
              placeholder="Search products, orders..." 
              className="bg-transparent border-none focus:ring-0 text-sm w-64 outline-none text-slate-700"
            />
          </div>
          <div className="flex items-center space-x-4">
            <button className="relative p-2 text-slate-400 hover:text-indigo-600 transition-colors">
              <Bell className="w-5 h-5" />
              {unreadAlerts > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-rose-500 rounded-full border border-white text-[10px] text-white flex items-center justify-center font-bold">
                  {unreadAlerts}
                </span>
              )}
            </button>
            <div className="h-8 w-px bg-slate-200"></div>
            <div className="flex items-center cursor-pointer group" onClick={logout}>
              <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-sm mr-2 group-hover:bg-indigo-200 transition-colors">
                {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
              </div>
              <div className="hidden md:block">
                <p className="text-sm font-medium text-slate-700 group-hover:text-indigo-600">{user.firstName} {user.lastName}</p>
                <p className="text-xs text-slate-500 capitalize">{user.role.replace('_', ' ').toLowerCase()}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-slate-50 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
