import { formatMoney } from '../utils/currency.js';

function Donut({ tea, food }) {
  const total = tea + food;
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const teaLength = total > 0 ? (tea / total) * circumference : 0;
  const foodLength = total > 0 ? (food / total) * circumference : 0;
  const gap = tea > 0 && food > 0 ? 3 : 0;

  return (
    <svg viewBox="0 0 120 120" className="h-36 w-36" role="img" aria-label="Tea and food split">
      <circle cx="60" cy="60" r={radius} fill="none" stroke="#E2E8F0" strokeWidth="14" />
      <g transform="rotate(-90 60 60)">
        {teaLength > 0 && (
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke="#1D4ED8"
            strokeWidth="14"
            strokeDasharray={`${Math.max(teaLength - gap, 0)} ${circumference}`}
            strokeLinecap="butt"
          />
        )}
        {foodLength > 0 && (
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke="#3B82F6"
            strokeWidth="14"
            strokeDasharray={`${Math.max(foodLength - gap, 0)} ${circumference}`}
            strokeDashoffset={-teaLength}
            strokeLinecap="butt"
          />
        )}
      </g>
    </svg>
  );
}

export function ExpenseChart({ tea, food, currency, caption = 'This month' }) {
  const total = tea + food;
  const teaShare = total > 0 ? Math.round((tea / total) * 100) : 0;
  const foodShare = total > 0 ? 100 - teaShare : 0;

  return (
    <div className="rounded-2xl border border-line bg-white p-4 shadow-card">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-navy">Tea vs food</h2>
        <p className="text-xs font-medium text-muted">{caption}</p>
      </div>
      <div className="mt-4 flex items-center gap-4">
        <div className="relative shrink-0">
          <Donut tea={tea} food={food} />
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[10px] font-medium uppercase tracking-wide text-muted">Total</span>
            <span className="max-w-16 text-center text-xs font-semibold text-navy">{formatMoney(total, currency)}</span>
          </div>
        </div>
        <div className="min-w-0 flex-1 space-y-3">
          <Legend color="#1D4ED8" label="Tea" amount={formatMoney(tea, currency)} share={teaShare} />
          <Legend color="#3B82F6" label="Food" amount={formatMoney(food, currency)} share={foodShare} />
        </div>
      </div>
    </div>
  );
}

function Legend({ color, label, amount, share }) {
  return (
    <div>
      <div className="flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
        <span className="text-sm font-medium text-navy">{label}</span>
        <span className="ml-auto text-xs text-muted">{share}%</span>
      </div>
      <p className="mt-0.5 pl-4 text-sm font-semibold text-navy">{amount}</p>
    </div>
  );
}

export function BarChart({ series, currency }) {
  const max = Math.max(...series.map((item) => item.total), 0);
  const showLabels = series.length > 0 && series.length <= 16;

  if (series.length === 0) {
    return <p className="text-sm text-muted">No spending in this period.</p>;
  }

  return (
    <div>
      <div className="flex h-36 items-end gap-1" aria-hidden="true">
        {series.map((item) => {
          const height = max === 0 || item.total === 0 ? 0 : Math.max((item.total / max) * 100, 6);
          return (
            <div key={item.key} className="flex h-full min-w-0 flex-1 flex-col justify-end" title={`${item.label}: ${formatMoney(item.total, currency)}`}>
              <div
                className="w-full rounded-t-md bg-primary"
                style={{ height: `${height}%` }}
              />
            </div>
          );
        })}
      </div>
      {showLabels && (
        <div className="mt-2 flex gap-1">
          {series.map((item) => (
            <span key={`${item.key}-label`} className="flex-1 truncate text-center text-[10px] text-muted">
              {item.label}
            </span>
          ))}
        </div>
      )}
      <ul className="sr-only">
        {series.map((item) => (
          <li key={`${item.key}-text`}>{item.label}: {formatMoney(item.total, currency)}</li>
        ))}
      </ul>
    </div>
  );
}
