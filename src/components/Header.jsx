import { Coffee, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { formatLongDate } from '../utils/date.js';

export function Header({ organisationName }) {
  const navigate = useNavigate();
  return (
    <header className="mb-5 flex items-start justify-between gap-3">
      <div className="flex min-w-0 items-start gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-tint text-primary">
          <Coffee size={22} />
        </span>
        <div className="min-w-0">
          <h1 className="truncate text-xl font-semibold tracking-tight text-navy">{organisationName}</h1>
          <p className="text-sm text-muted">Tea & Food Management</p>
          <p className="mt-1 text-xs font-medium text-navy-secondary">{formatLongDate()}</p>
        </div>
      </div>
      <button
        type="button"
        onClick={() => navigate('/settings')}
        aria-label="Open settings"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-white text-navy"
      >
        <Settings size={18} />
      </button>
    </header>
  );
}
