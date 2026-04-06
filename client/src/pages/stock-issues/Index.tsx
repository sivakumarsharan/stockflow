import { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Loader2, ArrowUpFromLine, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import type { StockIssue } from '../../types';
import { getStockIssuesApi } from '../../api/stockissues';
import AppLayout from '../../layouts/AppLayout';
import StatusBadge from '../../components/StatusBadge';

type StatusFilter = 'all' | 'draft' | 'confirmed';

const formatDate = (d: string) =>
  new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

export default function StockIssueIndex() {
  const navigate = useNavigate();

  const [issues, setIssues]           = useState<StockIssue[]>([]);
  const [loading, setLoading]         = useState(true);
  const [search, setSearch]           = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage]       = useState(1);
  const didMount = useRef(false);

  const fetchIssues = useCallback(
    async (page: number, q: string, status: StatusFilter) => {
      setLoading(true);
      try {
        const res = await getStockIssuesApi(page, status, q);
        setIssues(res.data.data);
        setCurrentPage(res.data.current_page);
        setLastPage(res.data.last_page);
      } catch {
        toast.error('Failed to load stock issues');
      } finally {
        setLoading(false);
      }
    }, []
  );

  useEffect(() => { fetchIssues(1, '', 'all'); }, [fetchIssues]);
  useEffect(() => {
    if (!didMount.current) { didMount.current = true; return; }
    const t = setTimeout(() => fetchIssues(1, search, statusFilter), 300);
    return () => clearTimeout(t);
  }, [search, statusFilter, fetchIssues]);

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto space-y-6">

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Stock Issues</h1>
            <p className="text-slate-500 text-sm mt-1">Record and manage outgoing stock</p>
          </div>
          <button onClick={() => navigate('/stock-issues/create')}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition">
            <Plus className="w-4 h-4" /> New Stock Issue
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-slate-600">Status:</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white transition"
            >
              <option value="all">All</option>
              <option value="draft">Draft</option>
              <option value="confirmed">Confirmed</option>
            </select>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search SI number or issued to..."
              className="pl-9 pr-4 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-56 transition" />
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  {['SI Number', 'Issued To', 'Date', 'Items', 'Status', 'Actions'].map((h) => (
                    <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {issues.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-16 text-center">
                      <ArrowUpFromLine className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                      <p className="text-slate-500 font-medium">No stock issues found</p>
                      <p className="text-slate-400 text-xs mt-1">Create your first Stock Issue</p>
                    </td>
                  </tr>
                ) : (
                  issues.map((issue) => (
                    <tr key={issue._id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <span className="font-mono font-semibold text-blue-600">{issue.issue_number}</span>
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-800">{issue.issued_to}</td>
                      <td className="px-6 py-4 text-slate-500">{formatDate(issue.issue_date)}</td>
                      <td className="px-6 py-4 text-slate-500">{issue.items?.length ?? 0} item(s)</td>
                      <td className="px-6 py-4"><StatusBadge status={issue.status} /></td>
                      <td className="px-6 py-4">
                        <button onClick={() => navigate(`/stock-issues/${issue._id}`)}
                          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition">
                          <Eye className="w-3.5 h-3.5" /> View
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}

          {lastPage > 1 && (
            <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between">
              <p className="text-sm text-slate-500">Page {currentPage} of {lastPage}</p>
              <div className="flex gap-2">
                <button onClick={() => fetchIssues(currentPage - 1, search, statusFilter)}
                  disabled={currentPage === 1}
                  className="px-3 py-1.5 text-sm border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition">
                  Previous
                </button>
                <button onClick={() => fetchIssues(currentPage + 1, search, statusFilter)}
                  disabled={currentPage === lastPage}
                  className="px-3 py-1.5 text-sm border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition">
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
