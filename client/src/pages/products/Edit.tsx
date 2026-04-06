import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, History, Loader2 } from 'lucide-react';
import type { Unit, Category, Product } from '../../types';
import type { AxiosError } from 'axios';
import type { ApiError } from '../../types';
import { getAllUnitsApi } from '../../api/units';
import { getAllCategoriesApi } from '../../api/categories';
import { getProductApi, updateProductApi } from '../../api/products';
import { getImageUrl } from '../../api/axios';
import AppLayout from '../../layouts/AppLayout';
import toast from 'react-hot-toast';

interface FormState {
  name:            string;
  unit_id:         string;
  category_id:     string;
  description:     string;
  min_stock_level: string;
  image:           File | null;
}
type FormErrors = Partial<Record<keyof FormState | 'general', string>>;

export default function ProductEdit() {
  // id is now a MongoDB ObjectId string — use directly, no Number()
  const { id }                      = useParams<{ id: string }>();
  const navigate                    = useNavigate();
  const [product, setProduct]       = useState<Product | null>(null);
  const [units, setUnits]           = useState<Unit[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [errors, setErrors]         = useState<FormErrors>({});
  const [form, setForm]             = useState<FormState>({
    name: '', unit_id: '', category_id: '', description: '', min_stock_level: '', image: null,
  });

  useEffect(() => {
    if (!id) return;
    Promise.all([
      getProductApi(id),   // id is already a string
      getAllUnitsApi(),
      getAllCategoriesApi(),
    ]).then(([pRes, uRes, cRes]) => {
      const p = pRes.data;
      setProduct(p);
      setUnits(uRes.data);
      setCategories(cRes.data);
      setForm({
        name:            p.name,
        unit_id:         p.unit._id,         // unit is populated object
        category_id:     p.category?._id ?? '',
        description:     p.description ?? '',
        min_stock_level: p.min_stock_level?.toString() ?? '',
        image:           null,
      });
      // Build image URL using the helper — replaces the Laravel storage URL
      if (p.image) setImagePreview(getImageUrl(p.image));
    });
  }, [id]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setForm((prev) => ({ ...prev, image: file }));
    const reader = new FileReader();
    reader.onload = (ev) => setImagePreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setSubmitting(true);
    setErrors({});

    const fd = new FormData();
    fd.append('name',            form.name);
    fd.append('unit_id',         form.unit_id);
    fd.append('description',     form.description);
    fd.append('min_stock_level', form.min_stock_level);
    // No _method: 'PUT' needed — Express handles PUT natively
    if (form.category_id) fd.append('category_id', form.category_id);
    if (form.image) fd.append('image', form.image);

    try {
      await updateProductApi(id, fd);  // id is already a string
      toast.success('Product updated successfully');
      navigate('/products');
    } catch (err) {
      const e = err as AxiosError<ApiError>;
      if (e.response?.data?.errors) {
        const mapped: FormErrors = {};
        Object.entries(e.response.data.errors).forEach(([k, v]) => {
          mapped[k as keyof FormErrors] = v[0];
        });
        setErrors(mapped);
      } else {
        setErrors({ general: e.response?.data?.message ?? 'Something went wrong' });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = "w-full px-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition";

  if (!product) return (
    <AppLayout>
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
      </div>
    </AppLayout>
  );

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-4">

        {/* Stock Overview Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-800">{product.name}</h1>
              <p className="text-slate-500 text-sm mt-1">
                Current Stock:{' '}
                <span className="font-semibold text-slate-800">
                  {product.quantity} {product.unit.symbol}
                </span>
                {product.category && (
                  <span className="ml-3 px-2 py-0.5 text-xs bg-teal-50 text-teal-700 rounded-full border border-teal-100">
                    {product.category.name}
                  </span>
                )}
              </p>
            </div>
            <div className="flex gap-2">
              <Link to="/products"
                className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-800 px-3 py-2 rounded-lg hover:bg-slate-100 transition">
                <ArrowLeft className="w-4 h-4" /> Back
              </Link>
              <Link to={`/products/${product._id}/history`}
                className="flex items-center gap-2 text-sm font-medium border border-slate-300 px-3 py-2 rounded-lg hover:bg-slate-50 transition">
                <History className="w-4 h-4" /> View History
              </Link>
            </div>
          </div>
        </div>

        {/* Edit Form Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <h2 className="text-lg font-semibold text-slate-800 mb-5">Edit Product Details</h2>

          {errors.general && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-5">
              {errors.general}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Product Name *</label>
              <input name="name" value={form.name} onChange={handleChange} required className={inputClass} />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Unit *</label>
                <select name="unit_id" value={form.unit_id} onChange={handleChange} required className={inputClass}>
                  <option value="" disabled>Select a unit</option>
                  {units.map((u) => (
                    <option key={u._id} value={u._id}>{u.name} ({u.symbol})</option>
                  ))}
                </select>
                {errors.unit_id && <p className="text-red-500 text-xs mt-1">{errors.unit_id}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Category <span className="text-slate-400">(Optional)</span>
                </label>
                <select name="category_id" value={form.category_id} onChange={handleChange} className={inputClass}>
                  <option value="">No Category</option>
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
              <textarea name="description" value={form.description} onChange={handleChange}
                rows={3} placeholder="Product description..." className={inputClass} />
              {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Min Stock Level <span className="text-slate-400">(Optional)</span>
              </label>
              <input name="min_stock_level" value={form.min_stock_level} onChange={handleChange}
                type="number" step="0.01" min="0" placeholder="0.00" className={inputClass} />
              <p className="text-slate-400 text-xs mt-1">Set a threshold to trigger low stock alerts</p>
              {errors.min_stock_level && <p className="text-red-500 text-xs mt-1">{errors.min_stock_level}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Product Image <span className="text-slate-400">(Optional)</span>
              </label>
              <input type="file" accept="image/*" onChange={handleImage}
                className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
              {errors.image && <p className="text-red-500 text-xs mt-1">{errors.image}</p>}
              {imagePreview && (
                <div className="mt-3">
                  <p className="text-xs text-slate-400 mb-2">Current / Preview image:</p>
                  <img src={imagePreview} alt="Preview"
                    className="h-32 w-32 object-cover rounded-xl border border-slate-200" />
                </div>
              )}
            </div>

            <div className="flex gap-3 pt-2">
              <Link to="/products"
                className="px-4 py-2.5 text-sm font-medium border border-slate-300 text-slate-600 rounded-lg hover:bg-slate-50 transition">
                Cancel
              </Link>
              <button type="submit" disabled={submitting}
                className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-lg transition">
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {submitting ? 'Updating...' : 'Update Product'}
              </button>
            </div>

          </form>
        </div>
      </div>
    </AppLayout>
  );
}
