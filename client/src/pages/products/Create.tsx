import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import type { Unit, Category } from '../../types';
import type { AxiosError } from 'axios';
import type { ApiError } from '../../types';
import { getAllUnitsApi } from '../../api/units';
import { getAllCategoriesApi } from '../../api/categories';
import { createProductApi } from '../../api/products';
import AppLayout from '../../layouts/AppLayout';
import toast from 'react-hot-toast';

interface FormState {
  name:            string;
  unit_id:         string;
  category_id:     string;
  description:     string;
  quantity:        string;
  min_stock_level: string;
  image:           File | null;
}

type FormErrors = Partial<Record<keyof FormState | 'general', string>>;

export default function ProductCreate() {
  const navigate                    = useNavigate();
  const [units, setUnits]           = useState<Unit[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [errors, setErrors]         = useState<FormErrors>({});

  const [form, setForm] = useState<FormState>({
    name: '', unit_id: '', category_id: '', description: '',
    quantity: '', min_stock_level: '', image: null,
  });

  useEffect(() => {
    getAllUnitsApi().then((r) => setUnits(r.data));
    getAllCategoriesApi().then((r) => setCategories(r.data));
  }, []);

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
    setSubmitting(true);
    setErrors({});

    const fd = new FormData();
    fd.append('name',            form.name);
    fd.append('unit_id',         form.unit_id);
    fd.append('description',     form.description);
    fd.append('quantity',        form.quantity);
    fd.append('min_stock_level', form.min_stock_level);
    // Only append category_id if one is selected
    if (form.category_id) fd.append('category_id', form.category_id);
    if (form.image) fd.append('image', form.image);

    try {
      await createProductApi(fd);
      toast.success('Product created successfully');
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

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-6">

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Create Product</h1>
            <p className="text-slate-500 text-sm mt-1">Add a new product to inventory</p>
          </div>
          <Link to="/products" className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-800 transition">
            <ArrowLeft className="w-4 h-4" /> Back
          </Link>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          {errors.general && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-6">
              {errors.general}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Product Name *</label>
              <input name="name" value={form.name} onChange={handleChange}
                placeholder="e.g., Rice" required className={inputClass} />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
            </div>

            {/* Unit + Category side by side */}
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
                {errors.category_id && <p className="text-red-500 text-xs mt-1">{errors.category_id}</p>}
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
              <textarea name="description" value={form.description} onChange={handleChange}
                rows={3} placeholder="Product description..." className={inputClass} />
              {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
            </div>

            {/* Quantity + Min stock */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Initial Stock Quantity *</label>
                <input name="quantity" value={form.quantity} onChange={handleChange}
                  type="number" step="0.01" min="0" placeholder="0.00" required className={inputClass} />
                {errors.quantity && <p className="text-red-500 text-xs mt-1">{errors.quantity}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Min Stock Level <span className="text-slate-400">(Optional)</span>
                </label>
                <input name="min_stock_level" value={form.min_stock_level} onChange={handleChange}
                  type="number" step="0.01" min="0" placeholder="0.00" className={inputClass} />
                {errors.min_stock_level && <p className="text-red-500 text-xs mt-1">{errors.min_stock_level}</p>}
              </div>
            </div>

            {/* Image */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Product Image <span className="text-slate-400">(Optional)</span>
              </label>
              <input type="file" accept="image/*" onChange={handleImage}
                className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
              {errors.image && <p className="text-red-500 text-xs mt-1">{errors.image}</p>}
              {imagePreview && (
                <img src={imagePreview} alt="Preview"
                  className="mt-3 h-32 w-32 object-cover rounded-xl border border-slate-200" />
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
                {submitting ? 'Creating...' : 'Create Product'}
              </button>
            </div>

          </form>
        </div>
      </div>
    </AppLayout>
  );
}
