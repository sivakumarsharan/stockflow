import { Loader2 } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  loading: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  confirmClass?: string;
}

export default function ConfirmModal({
  isOpen, onClose, onConfirm, loading,
  title, description,
  confirmLabel = 'Confirm',
  confirmClass = 'bg-blue-600 hover:bg-blue-700',
}: Props) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center
                    justify-center p-4">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl
                      w-full max-w-md p-6 z-10">
        <h3 className="text-lg font-semibold text-slate-800">
          {title}
        </h3>
        <p className="text-sm text-slate-500 mt-2 mb-6">
          {description}
        </p>
        <div className="flex gap-3 justify-end">
          <button
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 text-sm font-medium text-slate-600
                       border border-slate-300 rounded-lg
                       hover:bg-slate-50 disabled:opacity-50 transition"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={`flex items-center gap-2 px-4 py-2 text-sm
                        font-medium text-white rounded-lg
                        disabled:opacity-50 transition ${confirmClass}`}
          >
            {loading && (
              <Loader2 className="w-4 h-4 animate-spin" />
            )}
            {loading ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}