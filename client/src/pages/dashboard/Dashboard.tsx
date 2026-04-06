import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package, Ruler, TrendingUp, TrendingDown,
  AlertTriangle, ArrowRight, Tag,
} from 'lucide-react';
import AppLayout from '../../layouts/AppLayout';
import api from '../../api/axios';
import type { Product, Unit, Category, PaginatedResponse } from '../../types';

interface Stats {
  totalProducts:  number;
  totalUnits:     number;
  totalCategories: number;
  lowStockCount:  number;
}

export default function Dashboard() {
  const [stats, setStats]       = useState<Stats | null>(null);
  const [lowStock, setLowStock] = useState<Product[]>([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productsRes, unitsRes, categoriesRes] = await Promise.all([
          // per_page=100 fetches enough for the dashboard summary
          api.get<PaginatedResponse<Product>>('/products?per_page=100'),
          api.get<PaginatedResponse<Unit>>('/units?per_page=100'),
          api.get<PaginatedResponse<Category>>('/categories?per_page=100'),
        ]);

        const products   = productsRes.data.data;
        const units      = unitsRes.data.data;
        const categories = categoriesRes.data.data;

        // Use the Mongoose virtual `is_low_stock` from the backend,
        // falling back to a client-side check just in case
        const lowStockItems = products.filter(
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (p: { is_low_stock: any; min_stock_level: number | null; quantity: number; }) => p.is_low_stock || (p.min_stock_level !== null && p.quantity <= p.min_stock_level)
        );

        setStats({
          totalProducts:   products.length,
          totalUnits:      units.length,
          totalCategories: categories.length,
          lowStockCount:   lowStockItems.length,
        });
        setLowStock(lowStockItems.slice(0, 5));
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const statCards = [
    { label: 'Total Products',   value: stats?.totalProducts,   icon: Package,       color: 'bg-blue-500',   href: '/products' },
    { label: 'Total Units',      value: stats?.totalUnits,      icon: Ruler,         color: 'bg-violet-500', href: '/units' },
    { label: 'Categories',       value: stats?.totalCategories, icon: Tag,           color: 'bg-teal-500',   href: '/categories' },
    { label: 'Low Stock Alerts', value: stats?.lowStockCount,   icon: AlertTriangle, color: 'bg-amber-500',  href: '/products' },
  ];

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-6">

        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
          <p className="text-slate-500 text-sm mt-1">Overview of your inventory</p>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {statCards.map(({ label, value, icon: Icon, color, href }) => (
            <Link key={label} to={href}
              className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition">
              <div className={`${color} w-12 h-12 rounded-xl flex items-center justify-center shrink-0`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-800">
                  {loading ? <span className="animate-pulse text-slate-300">…</span> : (value ?? '—')}
                </p>
                <p className="text-slate-500 text-sm">{label}</p>
              </div>
            </Link>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <h2 className="font-semibold text-slate-700 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Add Product',    href: '/products/create',      icon: Package,      color: 'text-blue-600 bg-blue-50' },
              { label: 'Add Category',   href: '/categories',           icon: Tag,          color: 'text-teal-600 bg-teal-50' },
              { label: 'Bulk Add Stock', href: '/products/bulk-add',    icon: TrendingUp,   color: 'text-green-600 bg-green-50' },
              { label: 'Bulk Deduct',    href: '/products/bulk-deduct', icon: TrendingDown, color: 'text-red-600 bg-red-50' },
            ].map(({ label, href, icon: Icon, color }) => (
              <Link key={label} to={href}
                className={`flex flex-col items-center gap-2 p-4 rounded-xl ${color} hover:opacity-80 transition text-center`}>
                <Icon className="w-6 h-6" />
                <span className="text-xs font-medium">{label}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Low Stock Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <h2 className="font-semibold text-slate-700 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" /> Low Stock Items
            </h2>
            <Link to="/products" className="text-blue-600 text-sm flex items-center gap-1 hover:underline">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {loading ? (
            <div className="p-8 text-center text-slate-400">Loading...</div>
          ) : lowStock.length === 0 ? (
            <div className="p-8 text-center text-slate-400">
              ✅ All products have sufficient stock
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-500 uppercase text-xs">
                <tr>
                  <th className="px-5 py-3 text-left">Product</th>
                  <th className="px-5 py-3 text-left">Category</th>
                  <th className="px-5 py-3 text-left">Current Stock</th>
                  <th className="px-5 py-3 text-left">Min Level</th>
                  <th className="px-5 py-3 text-left">Unit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {lowStock.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50 transition">
                    <td className="px-5 py-3 font-medium text-slate-800">{p.name}</td>
                    <td className="px-5 py-3 text-slate-500">
                      {p.category ? (
                        <span className="px-2 py-0.5 text-xs bg-teal-50 text-teal-700 rounded-full border border-teal-100">
                          {p.category.name}
                        </span>
                      ) : '—'}
                    </td>
                    <td className="px-5 py-3">
                      <span className="text-red-600 font-semibold">{p.quantity}</span>
                    </td>
                    <td className="px-5 py-3 text-slate-500">{p.min_stock_level ?? '—'}</td>
                    <td className="px-5 py-3 text-slate-500">{p.unit?.symbol}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

      </div>
    </AppLayout>
  );
}
