/**
 * src/components/ExportButton.tsx
 *
 * A reusable dropdown export button.
 * Pass the formats you want and their onClick handlers.
 *
 * Usage (Products):
 *   <ExportButton
 *     formats={[
 *       { label: 'PDF',   icon: 'pdf',   onClick: () => exportProductsPdf(products) },
 *       { label: 'CSV',   icon: 'csv',   onClick: () => exportProductsCsv(products) },
 *       { label: 'Excel', icon: 'excel', onClick: () => exportProductsExcel(products) },
 *     ]}
 *   />
 *
 * Usage (GRN / Stock Issue detail page):
 *   <ExportButton
 *     formats={[
 *       { label: 'PDF', icon: 'pdf', onClick: () => exportGrnPdf(grn) },
 *     ]}
 *   />
 */

import { useState, useRef, useEffect } from 'react';
import { Download, FileText, FileSpreadsheet, ChevronDown } from 'lucide-react';

type FormatIcon = 'pdf' | 'csv' | 'excel';

interface ExportFormat {
  label:   string;
  icon:    FormatIcon;
  onClick: () => void;
}

interface ExportButtonProps {
  formats:  ExportFormat[];
  disabled?: boolean;
  size?:    'sm' | 'md';
}

const iconMap: Record<FormatIcon, React.ReactNode> = {
  pdf:   <FileText      className="w-4 h-4 text-red-500" />,
  csv:   <FileText      className="w-4 h-4 text-green-600" />,
  excel: <FileSpreadsheet className="w-4 h-4 text-emerald-600" />,
};

const labelColorMap: Record<FormatIcon, string> = {
  pdf:   'text-red-600 bg-red-50 border-red-100',
  csv:   'text-green-700 bg-green-50 border-green-100',
  excel: 'text-emerald-700 bg-emerald-50 border-emerald-100',
};

export default function ExportButton({ formats, disabled = false, size = 'md' }: ExportButtonProps) {
  const [open, setOpen]   = useState(false);
  const ref               = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const btnClass = size === 'sm'
    ? 'px-3 py-1.5 text-xs'
    : 'px-4 py-2 text-sm';

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        disabled={disabled}
        className={`flex items-center gap-2 font-medium border border-slate-300 text-slate-700 bg-white hover:bg-slate-50 rounded-lg transition disabled:opacity-50 ${btnClass}`}
      >
        <Download className="w-4 h-4" />
        Export
        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute right-0 mt-1.5 w-44 bg-white rounded-xl shadow-lg border border-slate-200 z-30 overflow-hidden">
          <div className="px-3 py-2 border-b border-slate-100">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Export as
            </p>
          </div>
          <div className="py-1">
            {formats.map(({ label, icon, onClick }) => (
              <button
                key={label}
                onClick={() => { onClick(); setOpen(false); }}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition"
              >
                {iconMap[icon]}
                <span>{label}</span>
                <span className={`ml-auto text-xs px-1.5 py-0.5 rounded border font-medium ${labelColorMap[icon]}`}>
                  .{label.toLowerCase()}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
