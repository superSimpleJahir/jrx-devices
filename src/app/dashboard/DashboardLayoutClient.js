'use client';

import { useState, createContext, useContext, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  LayoutDashboard, 
  Smartphone, 
  Receipt, 
  TrendingDown, 
  LogOut, 
  Menu, 
  X,
  KeyRound,
  User as UserIcon
} from 'lucide-react';

export const UserContext = createContext(null);

export function useUser() {
  return useContext(UserContext);
}

export default function DashboardLayoutClient({ children, user }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  // Guard: Redirect sales-staff away from dashboard & expenses
  useEffect(() => {
    if (user && user.role === 'sales-staff') {
      if (pathname === '/dashboard' || pathname === '/dashboard/expenses') {
        router.replace('/dashboard/products');
      }
    }
  }, [user, pathname, router]);

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { name: 'Inventory', icon: Smartphone, path: '/dashboard/products' },
    { name: 'Sales Manager', icon: Receipt, path: '/dashboard/sales' },
    { name: 'Expense Tracker', icon: TrendingDown, path: '/dashboard/expenses' },
    { name: 'Change Password', icon: KeyRound, path: '/dashboard/change-password' },
  ];

  const allowedMenuItems = menuItems.filter((item) => {
    if (user && user.role === 'sales-staff') {
      return item.path !== '/dashboard' && item.path !== '/dashboard/expenses';
    }
    return true;
  });

  const handleLogout = async () => {
    try {
      const res = await fetch('/api/auth/logout', {
        method: 'POST',
      });
      if (res.ok) {
        router.push('/login');
        router.refresh();
      }
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-zinc-900 text-zinc-300">
      {/* Brand logo header */}
      <div className="flex items-center gap-3 px-6 h-16 border-b border-zinc-800">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 shadow-md">
          <Smartphone className="h-4.5 w-4.5 text-white" />
        </div>
        <span className="text-xl font-bold tracking-tight text-white">
          JRX <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">Devices</span>
        </span>
      </div>

      {/* User info box */}
      <div className="p-4 mx-4 my-4 rounded-xl border border-zinc-800 bg-zinc-950/40 flex items-center gap-3">
        <div className="flex items-center justify-center w-10 h-10 rounded-full bg-zinc-800 border border-zinc-700">
          <UserIcon className="h-5 w-5 text-indigo-400" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-zinc-100 truncate">{user.username}</p>
          <p className="text-xs text-zinc-500 capitalize">{user.role}</p>
        </div>
      </div>

      {/* Navigation items */}
      <nav className="flex-1 min-h-0 overflow-y-auto space-y-1 px-4 py-2">
        {allowedMenuItems.map((item) => {
          const isActive = pathname === item.path;
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={item.path}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 group ${
                isActive
                  ? 'bg-indigo-600/10 border-l-4 border-indigo-500 text-indigo-400'
                  : 'hover:bg-zinc-800 hover:text-zinc-100 border-l-4 border-transparent'
              }`}
            >
              <Icon className={`h-5 w-5 shrink-0 ${isActive ? 'text-indigo-400' : 'text-zinc-500 group-hover:text-zinc-300'}`} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Logout button */}
      <div className="p-4 border-t border-zinc-800">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-lg text-sm font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 border-l-4 border-transparent transition duration-200"
        >
          <LogOut className="h-5 w-5 shrink-0 text-red-400" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <UserContext.Provider value={user}>
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex">
        {/* Desktop Sidebar (persistent) */}
        <aside className="hidden md:flex md:flex-col md:w-64 md:fixed md:inset-y-0 z-30">
          <SidebarContent />
        </aside>

        {/* Mobile Sidebar Drawer */}
        {sidebarOpen && (
          <div className="md:hidden fixed inset-0 z-50 flex">
            {/* Mobile Overlay */}
            <div 
              onClick={() => setSidebarOpen(false)} 
              className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300"
            />
            
            {/* Mobile Drawer panel */}
            <div className="relative flex flex-col w-64 max-w-xs h-full z-10 animate-slide-in">
              {/* Close button inside sidebar */}
              <button
                onClick={() => setSidebarOpen(false)}
                className="absolute top-4 right-4 text-zinc-400 hover:text-white p-1 rounded-md border border-zinc-800 bg-zinc-900"
              >
                <X className="h-5 w-5" />
              </button>
              <SidebarContent />
            </div>
          </div>
        )}

        {/* Main content wrapper */}
        <div className="flex-1 flex flex-col min-w-0 md:pl-64">
          {/* Top Navbar */}
          <header className="h-16 flex items-center justify-between px-4 sm:px-6 border-b border-zinc-800 bg-zinc-900/60 backdrop-blur-md sticky top-0 z-20">
            <button
               onClick={() => setSidebarOpen(true)}
              className="md:hidden p-2 rounded-lg border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 focus:outline-none"
            >
              <Menu className="h-6 w-6" />
            </button>
            
            <div className="hidden md:block">
              <h2 className="text-lg font-bold text-zinc-100 uppercase tracking-wide">
                {pathname === '/dashboard' ? 'Overview' : pathname.split('/').pop()}
              </h2>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-400 capitalize">
                {user.role}
              </span>
            </div>
          </header>

          {/* Content body */}
          <main className="flex-1 p-4 sm:p-6 overflow-y-auto">
            {children}
          </main>
        </div>
      </div>
    </UserContext.Provider>
  );
}
