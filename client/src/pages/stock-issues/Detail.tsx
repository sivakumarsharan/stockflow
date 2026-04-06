import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle, Pencil, Loader2, Package, ArrowUpFromLine } from 'lucide-react';
import toast from 'react-hot-toast';
import type { StockIssue } from '../../types';
import type { AxiosError } from 'axios';
import { getStockIssueApi, confirmStockIssueApi } from '../../api/stockissues';
import AppLayout from '../../layouts/AppLayout';
import StatusBadge from '../../components/StatusBadge';
import ConfirmModal from '../../components/ConfirmModal';
import ExportButton from '../../components/ExportButton';
import { exportStockIssuePdf } from '../../utils/exportUtils';

const formatDate = (d: string) =>
  new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });

const formatDateTime = (d: string) =>
  new Intl.DateTimeFormat('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }).format(new Date(d));

export default function StockIssueDetail() {
  const { id }                    = useParams<{ id: string }>();
  const navigate                  = useNavigate();
  const [issue, setIssue]         = useState<StockIssue | null>(null);
  const [loading, setLoading]     = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (!id) return;
    getStockIssueApi(id)   // id is already a string
      .then((r) => setIssue(r.data))
      .catch(() => toast.error('Failed to load stock issue'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleConfirm = async () => {
    if (!issue) return;
    setConfirming(true);
    try {
      const res = await confirmStockIssueApi(issue._id);
      setIssue(res.data.issue);
      toast.success(res.data.message);
      setShowModal(false);
    } catch (err) {
      const e = err as AxiosError<{ message: string }>;
      toast.error(e.response?.data?.message ?? 'Confirmation failed');
    } finally {
      setConfirming(false);
    }
  };

  if (loading) return (
    <AppLayout><div className="flex items-center justify-center py-20"><Loader2 className="w-6 h-6 animate-spin text-blue-600" /></div></AppLayout>
  );
  if (!issue) return (
    <AppLayout><div className="text-center py-20 text-slate-500">Stock Issue not found.</div></AppLayout>
  );

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ArrowUpFromLine className="w-7 h-7 text-blue-600" />
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-slate-800 font-mono">{issue.issue_number}</h1>
                <StatusBadge status={issue.status} />
              </div>
              <p className="text-slate-500 text-sm mt-0.5">Stock Issue</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Link to="/stock-issues"
              className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-800 px-3 py-2 rounded-lg hover:bg-slate-100 transition">
              <ArrowLeft className="w-4 h-4" /> Back
            </Link>
            <ExportButton
              formats={[{ label: 'PDF', icon: 'pdf', onClick: () => exportStockIssuePdf(issue) }]}
            />
            {issue.status === 'draft' && (
              <>
                <button onClick={() => navigate(`/stock-issues/${issue._id}/edit`)}
                  className="flex items-center gap-2 text-sm font-medium border border-slate-300 px-3 py-2 rounded-lg hover:bg-slate-50 transition">
                  <Pencil className="w-4 h-4" /> Edit
                </button>
                <button onClick={() => setShowModal(true)}
                  className="flex items-center gap-2 text-sm font-medium bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg transition">
                  <CheckCircle className="w-4 h-4" /> Confirm Issue
                </button>
              </>
            )}
          </div>
        </div>

        {/* Info Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <h2 className="font-semibold text-slate-700 mb-4">Issue Information</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Issued To',    value: issue.issued_to },
              { label: 'Issue Date',   value: formatDate(issue.issue_date) },
              // issued_by is a populated User object
              { label: 'Issued By',    value: issue.issued_by?.name },
              { label: 'Confirmed At', value: issue.confirmed_at ? formatDateTime(issue.confirmed_at) : '—' },
            ].map(({ label, value }) => (
              <div key={label}>
                <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">{label}</p>
                <p className="text-sm font-medium text-slate-800">{value}</p>
              </div>
            ))}
          </div>
          {issue.notes && (
            <div className="mt-4 pt-4 border-t border-slate-100">
              <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Notes</p>
              <p className="text-sm text-slate-600 italic">{issue.notes}</p>
            </div>
          )}
        </div>

        {issue.status === 'confirmed' && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center gap-3">
            <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
            <p className="text-sm text-emerald-700 font-medium">
              This Stock Issue has been confirmed. Stock levels have been deducted automatically.
            </p>
          </div>
        )}

        {/* Items Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="font-semibold text-slate-700">Items Issued ({issue.items.length})</h2>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                {['#', 'Product', 'Qty Issued', 'Unit', 'Notes'].map((h) => (
                  <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {issue.items.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-10 text-center text-slate-400">No items</td></tr>
              ) : (
                issue.items.map((item, idx) => (
                  <tr key={item._id} className="hover:bg-slate-50 transition">
                    <td className="px-6 py-4 text-slate-400">{idx + 1}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Package className="w-4 h-4 text-slate-400" />
                        <span className="font-medium text-slate-800">{item.product.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-semibold text-red-500">-{Number(item.quantity_issued)}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
                        {item.product.unit?.symbol}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-400 italic">{item.notes || '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
            {issue.items.length > 0 && (
              <tfoot className="bg-slate-50 border-t border-slate-200">
                <tr>
                  <td colSpan={2} className="px-6 py-3 text-sm font-semibold text-slate-700 text-right">Total Items:</td>
                  <td className="px-6 py-3 font-bold text-slate-800">{issue.items.length}</td>
                  <td colSpan={2} />
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      <ConfirmModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onConfirm={handleConfirm}
        loading={confirming}
        title="Confirm Stock Issue"
        description={`Confirming "${issue.issue_number}" will permanently deduct stock for all ${issue.items.length} item(s). This cannot be undone.`}
        confirmLabel="Confirm & Deduct Stock"
        confirmClass="bg-emerald-600 hover:bg-emerald-700"
      />
    </AppLayout>
  );
}
