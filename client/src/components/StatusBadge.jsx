export default function StatusBadge({ status, label = null }) {
  const map = {
    verified: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    pending: 'bg-amber-50 text-amber-800 border-amber-200',
    unverified: 'bg-red-50 text-red-800 border-red-200',
    shared: 'bg-yellow-100 text-neutral-900 border-yellow-300',
    individual: 'bg-neutral-100 text-neutral-800 border-neutral-300',
    'F-F': 'bg-neutral-900 text-yellow-400 border-neutral-900',
    'F-M': 'bg-yellow-100 text-neutral-900 border-yellow-300',
    ANY: 'bg-neutral-100 text-neutral-800 border-neutral-300',
    SOLO: 'bg-neutral-100 text-neutral-700 border-neutral-300',
    confirmed: 'bg-yellow-100 text-neutral-900 border-yellow-300',
    driver_accepted: 'bg-blue-50 text-blue-800 border-blue-200',
    arriving: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    in_progress: 'bg-amber-100 text-amber-900 border-amber-300',
    completed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    cancelled: 'bg-red-50 text-red-800 border-red-200',
    rejected: 'bg-red-50 text-red-800 border-red-200',
    open: 'bg-red-50 text-red-800 border-red-200',
    reviewed: 'bg-amber-50 text-amber-800 border-amber-200',
    resolved: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  };

  const style = map[status] || 'bg-neutral-100 text-neutral-700 border-neutral-200';
  const text = label || String(status || '').replace(/_/g, ' ');

  return (
    <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold capitalize ${style}`}>
      {text}
    </span>
  );
}
