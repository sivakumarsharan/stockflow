import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Package, TrendingUp, TrendingDown, Loader2 } from 'lucide-react';
import type { Product, InventoryTransaction } from '../../types';
import { getProductHistoryApi } from '../../api/products';
import AppLayout from '../../layouts/AppLayout';

const formatDate = (d: string) =>
  new Intl.DateTimeFormat('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }).format(new Date(d));

type TxWithUser = InventoryTransaction & { user?: { name: string } };

export default function ProductHistory() {
  const { id }                          = useParams<{ id: string }>();
  const [product, setProduct]           = useState<Product | null>(null);
  const [transactions, setTransactions] = useState<TxWithUser[]>([]);
  const [loading, setLoading]           = useState(true);
  const [currentPage, setCurrentPage]   = useState(1);
  const [lastPage, setLastPage]         = useState(1);

  const fetchHistory = async (page: number) => {
    if (!id) return;
    setLoading(true);
    try {
      // id is already a string — no Number() conversion needed
      const res = await getProductHistoryApi(id, page);
      setProduct(res.data.product);
      setTransactions(res.data.transactions.data as TxWithUser[]);
      setCurrentPage(res.data.transactions.current_page);
      setLastPage(res.data.transactions.last_page);
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fetchHistory(1); }, [id]);

  if (loading && !product) return (
    <AppLayout>
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
      </div>
    </AppLayout>
  );

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-4">

        {/* Header Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Package className="w-6 h-6 text-slate-400" />
              <div>
                <h1 className="text-2xl font-bold text-slate-800">{product?.name}</h1>
                <p className="text-slate-500 text-sm">
                  Current Stock:{' '}
                  <span className="font-semibold text-slate-800">
                    {product?.quantity ?? 0} {product?.unit.symbol}
                  </span>
                  {product?.category && (
                    <span className="ml-3 px-2 py-0.5 text-xs bg-teal-50 text-teal-700 rounded-full border border-teal-100">
                      {product.category.name}
                    </span>
                  )}
                </p>
              </div>
            </div>
            <Link to={`/products/${id}/edit`}
              className="flex items-center gap-2 text-sm font-medium border border-slate-300 px-3 py-2 rounded-lg hover:bg-slate-50 transition">
              <ArrowLeft className="w-4 h-4" /> Back to Product
            </Link>
          </div>
        </div>

        {/* Transactions */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <h2 className="text-lg font-semibold text-slate-800 mb-6">Transaction History</h2>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
            </div>
          ) : transactions.length === 0 ? (
            <div className="py-12 text-center text-slate-400">
              No transactions yet for this product.
            </div>
          ) : (
            <div className="space-y-4">
              {transactions.map((tx) => {
                const isAdd = tx.type === 'addition';
                return (
                  <div key={tx._id}
                    className={`relative border-l-2 pb-6 pl-8 last:border-l-0 last:pb-0 ${
                      isAdd ? 'border-green-200' : 'border-red-200'
                    }`}>
                    {/* Timeline dot */}
                    <div className={`absolute top-0 -left-3 w-6 h-6 rounded-full flex items-center justify-center ${
                      isAdd ? 'bg-green-50' : 'bg-red-50'
                    }`}>
                      {isAdd
                        ? <TrendingUp className="w-3 h-3 text-green-600" />
                        : <TrendingDown className="w-3 h-3 text-red-600" />}
                    </div>

                    <div className="bg-slate-50 rounded-xl p-4">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                              isAdd ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                            }`}>
                              {isAdd ? 'Addition' : 'Deduction'}
                            </span>
                            {/* Use createdAt (Mongoose) not created_at (Laravel) */}
                            <span className="text-xs text-slate-400">{formatDate(tx.createdAt)}</span>
                          </div>
                          <p className="text-xs text-slate-500">
                            by {tx.user?.name ?? 'System'}
                          </p>
                        </div>
                        <div className={`text-lg font-bold ${isAdd ? 'text-green-600' : 'text-red-600'}`}>
                          {isAdd ? '+' : '-'}{tx.quantity} {product?.unit.symbol}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-slate-500">
                        <span>{tx.previous_quantity} {product?.unit.symbol}</span>
                        <span>→</span>
                        <span className="font-medium text-slate-700">
                          {tx.new_quantity} {product?.unit.symbol}
                        </span>
                      </div>

                      {tx.notes && (
                        <div className="mt-3 pt-3 border-t border-slate-200">
                          <p className="text-sm text-slate-500 italic">"{tx.notes}"</p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {lastPage > 1 && (
            <div className="mt-6 flex items-center justify-center gap-2">
              <button onClick={() => fetchHistory(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-3 py-1.5 text-sm border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition">
                Previous
              </button>
              <span className="text-sm text-slate-500">{currentPage} / {lastPage}</span>
              <button onClick={() => fetchHistory(currentPage + 1)}
                disabled={currentPage === lastPage}
                className="px-3 py-1.5 text-sm border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition">
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
