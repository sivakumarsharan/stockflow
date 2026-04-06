import type { ReactNode } from 'react';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Package, Ruler, LogOut,
  Menu, X, ChevronRight,
  ClipboardList, ArrowUpFromLine, Tag,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { logoutApi } from '../api/auth';

// ── Nav items — Categories added between Units and GRN ────────
const navItems = [
  { label: 'Dashboard',    href: '/dashboard',    icon: LayoutDashboard },
  { label: 'Products',     href: '/products',     icon: Package },
  { label: 'Units',        href: '/units',        icon: Ruler },
  { label: 'Categories',   href: '/categories',   icon: Tag },
  { label: 'GRN',          href: '/grn',          icon: ClipboardList },
  { label: 'Stock Issues', href: '/stock-issues', icon: ArrowUpFromLine },
];

interface NavLinksProps {
  currentPath: string;
  onNavigate: () => void;
}

function NavLinks({ currentPath, onNavigate }: NavLinksProps) {
  return (
    <nav className="flex-1 px-4 py-4 space-y-1">
      {navItems.map(({ label, href, icon: Icon }) => {
        const active = currentPath.startsWith(href);
        return (
          <Link
            key={href}
            to={href}
            onClick={onNavigate}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
              active
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-300 hover:bg-slate-700 hover:text-white'
            }`}
          >
            <Icon className="w-5 h-5" />
            {label}
            {active && <ChevronRight className="w-4 h-4 ml-auto" />}
          </Link>
        );
      })}
    </nav>
  );
}

// ── Main Layout ───────────────────────────────────────────────
export default function AppLayout({ children }: { children: ReactNode }) {
  const { user, clearAuth }           = useAuth();
  const location                      = useLocation();
  const navigate                      = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logoutApi();
    } catch (error) {
      console.error('Logout error:', error);
    }
    clearAuth();
    navigate('/login');
  };

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="min-h-screen bg-slate-100 flex">

      {/* ── Desktop Sidebar ───────────────────────────────── */}
      <aside className="hidden lg:flex flex-col w-64 bg-slate-800 min-h-screen">
        <div className="p-6 border-b border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center">
              <Package className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-white text-lg">StockFlow</span>
          </div>
        </div>

        <NavLinks currentPath={location.pathname} onNavigate={closeSidebar} />

        <div className="p-4 border-t border-slate-700">
          <div className="flex items-center gap-3 px-4 py-3 mb-2">
            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-medium truncate">{user?.name}</p>
              <p className="text-slate-400 text-xs truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-slate-300 hover:bg-red-600 hover:text-white rounded-xl text-sm transition-all"
          >
            <LogOut className="w-5 h-5" /> Logout
          </button>
        </div>
      </aside>

      {/* ── Mobile Sidebar Overlay ────────────────────────── */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/60" onClick={closeSidebar} />
          <aside className="relative flex flex-col w-64 bg-slate-800 min-h-screen z-10">
            <div className="p-6 border-b border-slate-700 flex items-center justify-between">
              <span className="font-bold text-white text-lg">StockFlow</span>
              <button onClick={closeSidebar}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <NavLinks currentPath={location.pathname} onNavigate={closeSidebar} />
          </aside>
        </div>
      )}

      {/* ── Main Content ──────────────────────────────────── */}
      <div className="flex-1 flex flex-col">
        {/* Mobile top bar */}
        <header className="lg:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center gap-4">
          <button onClick={() => setSidebarOpen(true)} className="text-slate-600">
            <Menu className="w-6 h-6" />
          </button>
          <span className="font-semibold text-slate-800">StockFlow</span>
        </header>

        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
