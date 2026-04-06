import { useEffect, useState, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Search,
  Loader2,
  Package,
  Eye,
  ToggleLeft,
  ToggleRight,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Tag,
} from "lucide-react";
import toast from "react-hot-toast";
import type { Product, Category } from "../../types";
import type { AxiosError } from "axios";
import { getProductsApi, toggleProductStatusApi } from "../../api/products";
import { getAllCategoriesApi } from "../../api/categories";
import { getImageUrl } from "../../api/axios";
import AppLayout from "../../layouts/AppLayout";
import ExportButton from "../../components/ExportButton";
import {
  exportProductsPdf,
  exportProductsCsv,
  exportProductsExcel,
} from "../../utils/exportUtils";

type StatusFilter = "active" | "inactive" | "all";

export default function ProductsIndex() {
  const navigate = useNavigate();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const didMount = useRef(false);

  const fetchProducts = useCallback(
    async (page: number, q: string, status: StatusFilter, catId: string) => {
      setLoading(true);
      try {
        const res = await getProductsApi(page, q, status, catId || undefined);
        setProducts(res.data.data);
        setCurrentPage(res.data.current_page);
        setLastPage(res.data.last_page);
      } catch {
        toast.error("Failed to load products");
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    fetchProducts(1, "", "all", "");
    getAllCategoriesApi()
      .then((r) => setCategories(r.data))
      .catch(() => {});
  }, [fetchProducts]);

  useEffect(() => {
    if (!didMount.current) {
      didMount.current = true;
      return;
    }
    const t = setTimeout(
      () => fetchProducts(1, search, statusFilter, categoryFilter),
      300,
    );
    return () => clearTimeout(t);
  }, [search, statusFilter, categoryFilter, fetchProducts]);

  const handleToggle = async (product: Product) => {
    setTogglingId(product._id);
    try {
      await toggleProductStatusApi(product._id);
      toast.success(
        `Product ${product.is_active ? "deactivated" : "activated"}`,
      );
      fetchProducts(currentPage, search, statusFilter, categoryFilter);
    } catch (err) {
      const e = err as AxiosError<{ message: string }>;
      toast.error(e.response?.data?.message ?? "Failed to toggle status");
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Products</h1>
            <p className="text-slate-500 text-sm mt-1">
              Manage your inventory products
            </p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <ExportButton
              disabled={products.length === 0}
              formats={[
                {
                  label: "PDF",
                  icon: "pdf",
                  onClick: () => exportProductsPdf(products),
                },
                {
                  label: "CSV",
                  icon: "csv",
                  onClick: () => exportProductsCsv(products),
                },
                {
                  label: "Excel",
                  icon: "excel",
                  onClick: () => exportProductsExcel(products),
                },
              ]}
            />
            <button
              onClick={() => navigate("/products/bulk-add")}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium px-3 py-2 rounded-lg transition"
            >
              <TrendingUp className="w-4 h-4" /> Bulk Add
            </button>
            <button
              onClick={() => navigate("/products/bulk-deduct")}
              className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white text-sm font-medium px-3 py-2 rounded-lg transition"
            >
              <TrendingDown className="w-4 h-4" /> Bulk Deduct
            </button>
            <button
              onClick={() => navigate("/products/create")}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
            >
              <Plus className="w-4 h-4" /> New Product
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 items-center justify-between">
          <div className="flex flex-wrap gap-3 items-center">
            {/* Status filter dropdown */}
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-slate-600">
                Status:
              </label>
              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as StatusFilter)
                }
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white transition"
              >
                <option value="all">All</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            {/* Category filter dropdown */}
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-slate-600">
                Category:
              </label>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white transition"
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="pl-9 pr-4 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-56 transition"
            />
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  {[
                    "Product",
                    "Category",
                    "Stock",
                    "Unit",
                    "Status",
                    "Actions",
                  ].map((h) => (
                    <th
                      key={h}
                      className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-16 text-center">
                      <Package className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                      <p className="text-slate-500 font-medium">
                        No products found
                      </p>
                      <p className="text-slate-400 text-xs mt-1">
                        Create your first product
                      </p>
                    </td>
                  </tr>
                ) : (
                  products.map((product) => (
                    <tr
                      key={product._id}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {product.image ? (
                            <img
                              src={getImageUrl(product.image)}
                              alt={product.name}
                              className="w-9 h-9 rounded-lg object-cover border border-slate-200"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center">
                              <Package className="w-4 h-4 text-slate-400" />
                            </div>
                          )}
                          <div>
                            <p className="font-medium text-slate-800">
                              {product.name}
                            </p>
                            {product.description && (
                              <p className="text-xs text-slate-400 truncate max-w-40">
                                {product.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {product.category ? (
                          <span className="flex items-center gap-1 px-2 py-0.5 text-xs bg-teal-50 text-teal-700 rounded-full border border-teal-100 w-fit">
                            <Tag className="w-3 h-3" /> {product.category.name}
                          </span>
                        ) : (
                          <span className="text-slate-400 text-xs">—</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`font-semibold ${product.is_low_stock ? "text-red-600" : "text-slate-800"}`}
                          >
                            {product.quantity}
                          </span>
                          {product.is_low_stock && (
                            <span title="Low stock">
                              <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                            </span>
                          )}
                        </div>
                        {product.min_stock_level !== null && (
                          <p className="text-xs text-slate-400">
                            min: {product.min_stock_level}
                          </p>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
                          {product.unit?.symbol}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            product.is_active
                              ? "bg-green-50 text-green-700 border border-green-100"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {product.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() =>
                              navigate(`/products/${product._id}/edit`)
                            }
                            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
                          >
                            <Eye className="w-3.5 h-3.5" /> Edit
                          </button>
                          <button
                            onClick={() =>
                              navigate(`/products/${product._id}/history`)
                            }
                            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition"
                          >
                            History
                          </button>
                          <button
                            onClick={() => handleToggle(product)}
                            disabled={togglingId === product._id}
                            className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg transition disabled:opacity-50 ${
                              product.is_active
                                ? "text-amber-600 bg-amber-50 hover:bg-amber-100"
                                : "text-green-600 bg-green-50 hover:bg-green-100"
                            }`}
                          >
                            {togglingId === product._id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : product.is_active ? (
                              <>
                                <ToggleRight className="w-3.5 h-3.5" />
                              </>
                            ) : (
                              <>
                                <ToggleLeft className="w-3.5 h-3.5" />
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}

          {lastPage > 1 && (
            <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Page {currentPage} of {lastPage}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() =>
                    fetchProducts(
                      currentPage - 1,
                      search,
                      statusFilter,
                      categoryFilter,
                    )
                  }
                  disabled={currentPage === 1}
                  className="px-3 py-1.5 text-sm border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  Previous
                </button>
                <button
                  onClick={() =>
                    fetchProducts(
                      currentPage + 1,
                      search,
                      statusFilter,
                      categoryFilter,
                    )
                  }
                  disabled={currentPage === lastPage}
                  className="px-3 py-1.5 text-sm border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
