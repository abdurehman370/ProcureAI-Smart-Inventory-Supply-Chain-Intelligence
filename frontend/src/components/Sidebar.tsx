'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Package, Box, Truck, FileText, BarChart3, AlertTriangle, Settings, ChevronLeft, ChevronRight, Hexagon } from 'lucide-react';

export default function Sidebar({ user, open, setOpen }: { user: any, open: boolean, setOpen: (v: boolean) => void }) {
  const pathname = usePathname();

  const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Products', href: '/dashboard/products', icon: Package, roles: ['ADMIN', 'INVENTORY_MANAGER', 'PROCUREMENT_OFFICER'] },
    { name: 'Inventory', href: '/dashboard/inventory', icon: Box, roles: ['ADMIN', 'INVENTORY_MANAGER'] },
    { name: 'Suppliers', href: '/dashboard/suppliers', icon: Truck, roles: ['ADMIN', 'PROCUREMENT_OFFICER'] },
    { name: 'Purchase Orders', href: '/dashboard/purchase-orders', icon: FileText, roles: ['ADMIN', 'PROCUREMENT_OFFICER', 'SUPPLIER'] },
    { name: 'Analytics', href: '/dashboard/analytics', icon: BarChart3, roles: ['ADMIN', 'PROCUREMENT_OFFICER'] },
    { name: 'Alerts', href: '/dashboard/alerts', icon: AlertTriangle },
  ];

  const filteredNav = navItems.filter(item => !item.roles || item.roles.includes(user.role));

  return (
    <div className={`fixed inset-y-0 left-0 bg-slate-900 border-r border-slate-800 text-slate-300 transition-all duration-300 z-20 flex flex-col ${open ? 'w-64' : 'w-20'}`}>
      <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800">
        <div className="flex items-center">
          <Hexagon className="w-8 h-8 text-indigo-500 shrink-0" />
          {open && <span className="ml-3 font-bold text-white tracking-wide shrink-0">SmartProcure</span>}
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto py-4">
        <nav className="space-y-1 px-3">
          {filteredNav.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
            const Icon = item.icon;
            
            return (
              <Link key={item.name} href={item.href}
                className={`flex items-center px-3 py-2.5 rounded-lg transition-all duration-200 group ${
                  isActive 
                    ? 'bg-indigo-500/10 text-indigo-400 font-medium' 
                    : 'hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-indigo-400' : 'text-slate-400 group-hover:text-slate-200'}`} />
                {open && <span className="ml-3">{item.name}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-slate-800">
        <button 
          onClick={() => setOpen(!open)}
          className="w-full flex items-center justify-center p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
        >
          {open ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
        </button>
      </div>
    </div>
  );
}
