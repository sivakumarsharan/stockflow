import { useEffect, useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Plus, Trash2, PackageMinus, AlertTriangle, Loader2 } from 'lucide-react';
import type { Product } from '../../types';
import type { AxiosError } from 'axios';
import { getAllProductsApi, bulkDeductApi } from '../../api/products';
import AppLayout from '../../layouts/AppLayout';
import toast from 'react-hot-toast';

interface StockItem { product_id: string; quantity: string; }

export default function BulkDeduct() {
  const navigate                    = useNavigate();
  const [products, setProducts]     = useState<Product[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [notes, setNotes]           = useState('');
  const [items, setItems]           = useState<StockItem[]>([{ product_id: '', quantity: '' }]);
  const [serverError, setServerError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    getAllProductsApi().then((res) => setProducts(res.data));
  }, []);

  const getProduct     = (pid: string) => products.find((p) => p._id === pid);
  const isInsufficient = (item: StockItem) => {
    if (!item.product_id || !item.quantity) return false;
    const p = getProduct(item.product_id);
    return p ? Number(item.quantity) > p.quantity : false;
  };

  const totalItems = useMemo(() => items.filter((i) => i.product_id && i.quantity).length, [items]);
  const hasErrors  = useMemo(() => items.some(isInsufficient), [items, products]); // eslint-disable-line react-hooks/exhaustive-deps

  const addRow    = () => setItems((prev) => [...prev, { product_id: '', quantity: '' }]);
  const removeRow = (idx: number) => {
    if (items.length === 1) return;
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };
  const updateItem = (idx: number, field: keyof StockItem, value: string) => {
    setItems((prev) => prev.map((item, i) => i === idx ? { ...item, [field]: value } : item));
    setFieldErrors((prev) => { const n = { ...prev }; delete n[`items.${idx}.${field}`]; return n; });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setServerError('');
    setFieldErrors({});
    try {
      await bulkDeductApi({
        items: items
          .filter((i) => i.product_id && i.quantity)
          .map((i) => ({ product_id: i.product_id, quantity: Number(i.quantity) })),
        notes: notes || undefined,
      });
      toast.success(`Stock deducted from ${totalItems} product(s)`);
      navigate('/products');
    } catch (err) {
      const e = err as AxiosError<{ message: string; errors?: Record<string, string[]> }>;
      if (e.response?.data?.errors) {
        const mapped: Record<string, string> = {};
        Object.entries(e.response.data.errors).forEach(([k, v]) => { mapped[k] = v[0]; });
        setFieldErrors(mapped);
      } else {
        setServerError(e.response?.data?.message ?? 'Something went wrong');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const selectClass = "w-full h-9 px-3 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white";

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <PackageMinus className="w-7 h-7 text-red-500" />
            <div>
              <h1 className="text-2xl font-bold text-slate-800">Bulk Deduct Stock</h1>
              <p className="text-slate-500 text-sm">Deduct stock from multiple products at once</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-400">Total Items</p>
            <p className="text-2xl font-bold text-slate-800">{totalItems}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          {serverError && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-5">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="text-sm font-semibold text-slate-700">Products</label>
                <button type="button" onClick={addRow}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium border border-slate-300 rounded-lg hover:bg-slate-50 transition">
                  <Plus className="w-4 h-4" /> Add Row
                </button>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50">
                    <tr>
                      {['#', 'Product', 'Available', 'Quantity', 'Unit', 'Remove'].map((h) => (
                        <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {items.map((item, idx) => {
                      const insufficient = isInsufficient(item);
                      return (
                        <tr key={idx} className={insufficient ? 'bg-red-50' : ''}>
                          <td className="px-4 py-3 text-slate-400">{idx + 1}</td>
                          <td className="px-4 py-3 min-w-50">
                            <select value={item.product_id}
                              onChange={(e) => updateItem(idx, 'product_id', e.target.value)}
                              required className={selectClass}>
                              <option value="" disabled>Select product</option>
                              {products.map((p) => (
                                <option key={p._id} value={p._id}
                                  disabled={items.some((i, ii) => ii !== idx && i.product_id === p._id)}>
                                  {p.name}
                                </option>
                              ))}
                            </select>
                            {fieldErrors[`items.${idx}.product_id`] && (
                              <p className="text-red-500 text-xs mt-1">{fieldErrors[`items.${idx}.product_id`]}</p>
                            )}
                          </td>
                          <td className="px-4 py-3 text-slate-600 font-medium">
                            {item.product_id
                              ? `${getProduct(item.product_id)?.quantity ?? 0} ${getProduct(item.product_id)?.unit.symbol ?? ''}`
                              : '—'}
                          </td>
                          <td className="px-4 py-3">
                            <input type="number" value={item.quantity}
                              onChange={(e) => updateItem(idx, 'quantity', e.target.value)}
                              step="0.01" min="0.01"
                              max={item.product_id ? getProduct(item.product_id)?.quantity : undefined}
                              placeholder="0.00" required
                              className={`w-28 px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition ${
                                insufficient ? 'border-red-400' : 'border-slate-300'
                              }`} />
                            {insufficient && (
                              <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                                <AlertTriangle className="w-3 h-3" /> Insufficient stock
                              </p>
                            )}
                          </td>
                          <td className="px-4 py-3 text-slate-500">
                            {getProduct(item.product_id)?.unit.symbol ?? '—'}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <button type="button" onClick={() => removeRow(idx)}
                              disabled={items.length === 1}
                              className="p-1.5 text-red-400 hover:bg-red-100 rounded-lg disabled:opacity-30 transition">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Notes <span className="text-slate-400">(Optional)</span>
              </label>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)}
                rows={3} placeholder="e.g., Sold to Customer ABC..."
                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition" />
            </div>

            {totalItems > 0 && (
              <div className="bg-red-50 border border-red-100 rounded-xl p-4">
                <h3 className="text-sm font-semibold text-red-800 mb-2">Summary</h3>
                <ul className="space-y-1">
                  {items.filter((i) => i.product_id && i.quantity).map((item, idx) => (
                    <li key={idx} className="text-sm text-red-700">
                      • {getProduct(item.product_id)?.name}:{' '}
                      <span className="font-semibold">
                        -{item.quantity} {getProduct(item.product_id)?.unit.symbol}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {hasErrors && (
              <div className="bg-red-50 border border-red-300 rounded-xl p-4 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-red-700">Insufficient Stock</p>
                  <p className="text-sm text-red-600 mt-0.5">Some products don't have enough stock. Adjust quantities.</p>
                </div>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <Link to="/products"
                className="px-4 py-2.5 text-sm font-medium border border-slate-300 text-slate-600 rounded-lg hover:bg-slate-50 transition">
                Cancel
              </Link>
              <button type="submit" disabled={submitting || totalItems === 0 || hasErrors}
                className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white rounded-lg transition">
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {submitting ? 'Processing...' : `Deduct from ${totalItems} Product${totalItems !== 1 ? 's' : ''}`}
              </button>
            </div>
          </form>
        </div>
      </div>
    </AppLayout>
  );
}
