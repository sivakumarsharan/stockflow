import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Plus, Trash2, ClipboardList, Loader2 } from 'lucide-react';
import type { Product } from '../../types';
import type { AxiosError } from 'axios';
import { getAllProductsApi } from '../../api/products';
import { createGrnApi } from '../../api/grn';
import type { GrnItemPayload } from '../../api/grn';
import AppLayout from '../../layouts/AppLayout';
import toast from 'react-hot-toast';

interface ItemRow {
  product_id:        string;
  quantity_received: string;
  notes:             string;
}

export default function GrnCreate() {
  const navigate                    = useNavigate();
  const [products, setProducts]     = useState<Product[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const [form, setForm] = useState({
    source:        '',
    received_date: new Date().toISOString().split('T')[0],
    notes:         '',
  });

  const [items, setItems] = useState<ItemRow[]>([
    { product_id: '', quantity_received: '', notes: '' },
  ]);

  useEffect(() => {
    getAllProductsApi().then((r) => setProducts(r.data));
  }, []);

  const getProduct = (pid: string) => products.find((p) => p._id === pid);

  const addRow    = () => setItems((prev) => [...prev, { product_id: '', quantity_received: '', notes: '' }]);
  const removeRow = (idx: number) => {
    if (items.length === 1) return;
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };
  const updateItem = (idx: number, field: keyof ItemRow, value: string) =>
    setItems((prev) => prev.map((item, i) => i === idx ? { ...item, [field]: value } : item));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setServerError('');

    const payload = {
      ...form,
      items: items
        .filter((i) => i.product_id && i.quantity_received)
        .map((i): GrnItemPayload => ({
          // product_id is already a string (_id)
          product_id:        i.product_id,
          quantity_received: Number(i.quantity_received),
          notes:             i.notes || undefined,
        })),
    };

    try {
      await createGrnApi(payload);
      toast.success('GRN created successfully');
      navigate('/grn');
    } catch (err) {
      const e = err as AxiosError<{ message: string }>;
      setServerError(e.response?.data?.message ?? 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = "w-full px-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition";
  const selectClass = "w-full h-10 px-3 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white";

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ClipboardList className="w-7 h-7 text-blue-600" />
            <div>
              <h1 className="text-2xl font-bold text-slate-800">New GRN</h1>
              <p className="text-slate-500 text-sm">Record goods received from a supplier</p>
            </div>
          </div>
          <Link to="/grn" className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-800 px-3 py-2 rounded-lg hover:bg-slate-100 transition">
            ← Back
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {serverError && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {serverError}
            </div>
          )}

          {/* Header fields */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 space-y-4">
            <h2 className="font-semibold text-slate-700">GRN Details</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Source / Supplier *</label>
                <input value={form.source} onChange={(e) => setForm((p) => ({ ...p, source: e.target.value }))}
                  placeholder="e.g., ABC Suppliers Ltd" required className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Received Date *</label>
                <input type="date" value={form.received_date}
                  onChange={(e) => setForm((p) => ({ ...p, received_date: e.target.value }))}
                  required className={inputClass} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Notes <span className="text-slate-400">(Optional)</span></label>
              <textarea value={form.notes} onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                rows={2} placeholder="Additional notes..." className={inputClass} />
            </div>
          </div>

          {/* Items */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-slate-700">Items Received</h2>
              <button type="button" onClick={addRow}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium border border-slate-300 rounded-lg hover:bg-slate-50 transition">
                <Plus className="w-4 h-4" /> Add Item
              </button>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    {['#', 'Product', 'Qty Received', 'Unit', 'Notes', ''].map((h, i) => (
                      <th key={i} className="px-4 py-3 text-left text-xs font-semibold text-slate-500">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((item, idx) => (
                    <tr key={idx}>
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
                      </td>
                      <td className="px-4 py-3">
                        <input type="number" value={item.quantity_received}
                          onChange={(e) => updateItem(idx, 'quantity_received', e.target.value)}
                          step="0.01" min="0.01" placeholder="0.00" required
                          className="w-28 px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition" />
                      </td>
                      <td className="px-4 py-3 text-slate-500 text-sm">
                        {getProduct(item.product_id)?.unit.symbol ?? '—'}
                      </td>
                      <td className="px-4 py-3">
                        <input type="text" value={item.notes}
                          onChange={(e) => updateItem(idx, 'notes', e.target.value)}
                          placeholder="Optional note"
                          className="w-36 px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition" />
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button type="button" onClick={() => removeRow(idx)}
                          disabled={items.length === 1}
                          className="p-1.5 text-red-400 hover:bg-red-50 rounded-lg disabled:opacity-30 transition">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex gap-3">
            <Link to="/grn"
              className="px-4 py-2.5 text-sm font-medium border border-slate-300 text-slate-600 rounded-lg hover:bg-slate-50 transition">
              Cancel
            </Link>
            <button type="submit" disabled={submitting}
              className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-lg transition">
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {submitting ? 'Creating...' : 'Create GRN'}
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
