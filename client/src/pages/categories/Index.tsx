import { useEffect, useState, useCallback, useRef } from "react";
import {
  Plus,
  Pencil,
  Search,
  Loader2,
  Tag,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import toast from "react-hot-toast";
import type { Category } from "../../types";
import type { AxiosError } from "axios";
import {
  getCategoriesApi,
  createCategoryApi,
  updateCategoryApi,
  toggleCategoryStatusApi,
} from "../../api/categories";
import type { CategoryPayload } from "../../api/categories";
import AppLayout from "../../layouts/AppLayout";

type StatusFilter = "active" | "inactive" | "all";

interface CategoryModal {
  open: boolean;
  category: Category | null;
}

export default function CategoriesIndex() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [modal, setModal] = useState<CategoryModal>({
    open: false,
    category: null,
  });
  const [form, setForm] = useState<CategoryPayload>({
    name: "",
    description: "",
  });
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const didMount = useRef(false);

  const fetchCategories = useCallback(
    async (page: number, q: string, status: StatusFilter) => {
      setLoading(true);
      try {
        const res = await getCategoriesApi(page, status, q);
        setCategories(res.data.data);
        setCurrentPage(res.data.current_page);
        setLastPage(res.data.last_page);
      } catch {
        toast.error("Failed to load categories");
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    fetchCategories(1, "", "all");
  }, [fetchCategories]);

  useEffect(() => {
    if (!didMount.current) {
      didMount.current = true;
      return;
    }
    const t = setTimeout(() => fetchCategories(1, search, statusFilter), 300);
    return () => clearTimeout(t);
  }, [search, statusFilter, fetchCategories]);

  const openCreate = () => {
    setForm({ name: "", description: "" });
    setFormError("");
    setModal({ open: true, category: null });
  };

  const openEdit = (category: Category) => {
    setForm({ name: category.name, description: category.description });
    setFormError("");
    setModal({ open: true, category });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError("");
    try {
      if (modal.category) {
        await updateCategoryApi(modal.category._id, form);
        toast.success("Category updated successfully");
      } else {
        await createCategoryApi(form);
        toast.success("Category created successfully");
      }
      setModal({ open: false, category: null });
      fetchCategories(currentPage, search, statusFilter);
    } catch (err) {
      const e = err as AxiosError<{ message: string }>;
      setFormError(e.response?.data?.message ?? "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async (category: Category) => {
    setTogglingId(category._id);
    try {
      await toggleCategoryStatusApi(category._id);
      toast.success(
        `Category ${category.is_active ? "deactivated" : "activated"}`,
      );
      fetchCategories(currentPage, search, statusFilter);
    } catch (err) {
      const e = err as AxiosError<{ message: string }>;
      toast.error(e.response?.data?.message ?? "Failed to toggle status");
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Categories</h1>
            <p className="text-slate-500 text-sm mt-1">
              Organise your products into categories
            </p>
          </div>
          <button
            onClick={openCreate}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition"
          >
            <Plus className="w-4 h-4" /> New Category
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-slate-600">
              Status:
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white transition"
            >
              <option value="all">All</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search categories..."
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
                  {["Name", "Description", "Status", "Actions"].map((h) => (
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
                {categories.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-16 text-center">
                      <Tag className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                      <p className="text-slate-500 font-medium">
                        No categories found
                      </p>
                      <p className="text-slate-400 text-xs mt-1">
                        Create your first category
                      </p>
                    </td>
                  </tr>
                ) : (
                  categories.map((cat) => (
                    <tr
                      key={cat._id}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Tag className="w-4 h-4 text-teal-500" />
                          <span className="font-medium text-slate-800">
                            {cat.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-500 max-w-xs truncate">
                        {cat.description || "—"}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            cat.is_active
                              ? "bg-green-50 text-green-700 border border-green-100"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {cat.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openEdit(cat)}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
                          >
                            <Pencil className="w-3.5 h-3.5" /> Edit
                          </button>
                          <button
                            onClick={() => handleToggle(cat)}
                            disabled={togglingId === cat._id}
                            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition ${
                              cat.is_active
                                ? "text-amber-600 bg-amber-50 hover:bg-amber-100"
                                : "text-green-600 bg-green-50 hover:bg-green-100"
                            } disabled:opacity-50`}
                          >
                            {togglingId === cat._id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : cat.is_active ? (
                              <>
                                <ToggleRight className="w-3.5 h-3.5" />{" "}
                                Deactivate
                              </>
                            ) : (
                              <>
                                <ToggleLeft className="w-3.5 h-3.5" /> Activate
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
                    fetchCategories(currentPage - 1, search, statusFilter)
                  }
                  disabled={currentPage === 1}
                  className="px-3 py-1.5 text-sm border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  Previous
                </button>
                <button
                  onClick={() =>
                    fetchCategories(currentPage + 1, search, statusFilter)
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

      {/* Create / Edit Modal */}
      {modal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
            <div className="px-6 py-4 border-b border-slate-100">
              <h2 className="font-semibold text-slate-800">
                {modal.category ? "Edit Category" : "New Category"}
              </h2>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {formError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                  {formError}
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Name *
                </label>
                <input
                  value={form.name}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="e.g., Beverages"
                  required
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Description <span className="text-slate-400">(Optional)</span>
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, description: e.target.value }))
                  }
                  rows={3}
                  placeholder="Brief description of this category..."
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModal({ open: false, category: null })}
                  className="flex-1 px-4 py-2.5 text-sm font-medium border border-slate-300 text-slate-600 rounded-lg hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-lg transition"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {modal.category ? "Update" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
