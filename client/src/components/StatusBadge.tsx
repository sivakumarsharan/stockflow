/**
 * src/components/StatusBadge.tsx
 *
 * Used by GRN and Stock Issue pages to show status.
 * Clean design — no bullet dots, clear colours.
 */

interface Props {
  status: 'draft' | 'confirmed';
}

export default function StatusBadge({ status }: Props) {
  if (status === 'confirmed') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 border border-emerald-200">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
        Confirmed
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700 border border-amber-200">
      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
      Draft
    </span>
  );
}
