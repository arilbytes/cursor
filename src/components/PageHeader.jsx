import { Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function PageHeader({ title, subtitle }) {
  const navigate = useNavigate();
  return (
    <div className="mb-5 flex items-start justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-navy">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      <button
        type="button"
        onClick={() => navigate('/settings')}
        aria-label="Open settings"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-white text-navy"
      >
        <Settings size={18} />
      </button>
    </div>
  );
}
