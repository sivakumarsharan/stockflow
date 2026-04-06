import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthProvider';
import { useAuth } from './hooks/useAuth';
import { Loader2 } from 'lucide-react';
import type { ReactNode } from 'react';

// ── Auth pages ────────────────────────────────────────────────
import Login    from './pages/auth/Login';
import Register from './pages/auth/Register';

// ── App pages ─────────────────────────────────────────────────
import Dashboard from './pages/dashboard/Dashboard';

import UnitsIndex from './pages/units/Index';

import CategoriesIndex from './pages/categories/Index';  // NEW

import ProductsIndex  from './pages/products/Index';
import ProductCreate  from './pages/products/Create';
import ProductEdit    from './pages/products/Edit';
import ProductHistory from './pages/products/History';
import BulkAdd        from './pages/products/BulkAdd';
import BulkDeduct     from './pages/products/BulkDeduct';

import GrnIndex  from './pages/grn/Index';
import GrnCreate from './pages/grn/Create';
import GrnDetail from './pages/grn/Detail';

import StockIssueIndex  from './pages/stock-issues/Index';
import StockIssueCreate from './pages/stock-issues/Create';
import StockIssueDetail from './pages/stock-issues/Detail';

// ── Route Guards ──────────────────────────────────────────────

function PrivateRoute({ children }: { children: ReactNode }) {
  const { token, isLoading } = useAuth();
  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
    </div>
  );
  return token ? <>{children}</> : <Navigate to="/login" replace />;
}

function GuestRoute({ children }: { children: ReactNode }) {
  const { token, isLoading } = useAuth();
  if (isLoading) return null;
  return !token ? <>{children}</> : <Navigate to="/dashboard" replace />;
}

// ── Routes ────────────────────────────────────────────────────

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      {/* Auth */}
      <Route path="/login"    element={<GuestRoute><Login /></GuestRoute>} />
      <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />

      {/* Dashboard */}
      <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />

      {/* Units */}
      <Route path="/units" element={<PrivateRoute><UnitsIndex /></PrivateRoute>} />

      {/* Categories — NEW */}
      <Route path="/categories" element={<PrivateRoute><CategoriesIndex /></PrivateRoute>} />

      {/* Products */}
      <Route path="/products"              element={<PrivateRoute><ProductsIndex /></PrivateRoute>} />
      <Route path="/products/create"       element={<PrivateRoute><ProductCreate /></PrivateRoute>} />
      <Route path="/products/bulk-add"     element={<PrivateRoute><BulkAdd /></PrivateRoute>} />
      <Route path="/products/bulk-deduct"  element={<PrivateRoute><BulkDeduct /></PrivateRoute>} />
      {/* :id is now a MongoDB ObjectId string — no other change needed */}
      <Route path="/products/:id/edit"     element={<PrivateRoute><ProductEdit /></PrivateRoute>} />
      <Route path="/products/:id/history"  element={<PrivateRoute><ProductHistory /></PrivateRoute>} />

      {/* GRN */}
      <Route path="/grn"        element={<PrivateRoute><GrnIndex /></PrivateRoute>} />
      <Route path="/grn/create" element={<PrivateRoute><GrnCreate /></PrivateRoute>} />
      <Route path="/grn/:id"    element={<PrivateRoute><GrnDetail /></PrivateRoute>} />

      {/* Stock Issues */}
      <Route path="/stock-issues"        element={<PrivateRoute><StockIssueIndex /></PrivateRoute>} />
      <Route path="/stock-issues/create" element={<PrivateRoute><StockIssueCreate /></PrivateRoute>} />
      <Route path="/stock-issues/:id"    element={<PrivateRoute><StockIssueDetail /></PrivateRoute>} />
    </Routes>
  );
}

// ── App root ──────────────────────────────────────────────────

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
