import { Coffee, Pencil, Trash2, UtensilsCrossed } from 'lucide-react';
import { formatMoney, formatQuantity } from '../utils/currency.js';
import { formatDisplayDate, formatTimestamp } from '../utils/date.js';

export function TransactionCard({
  transaction,
  currency,
  onEdit,
  onDelete,
  expanded = false,
  onToggle,
}) {
  const Icon = transaction.category === 'Food' ? UtensilsCrossed : Coffee;

  const summary = (
        <div className="flex items-start gap-3">
          <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${transaction.category === 'Food' ? 'bg-accent/15 text-primary' : 'bg-tint text-primary'}`}>
            <Icon size={18} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate font-semibold text-navy">{transaction.itemName}</p>
                <p className="mt-0.5 truncate text-xs text-muted">
                  {transaction.category} · {formatDisplayDate(transaction.date)}
                  {transaction.vendor ? ` · ${transaction.vendor}` : ''}
                </p>
              </div>
              <p className="shrink-0 text-sm font-semibold text-navy">{formatMoney(transaction.totalAmount, currency)}</p>
            </div>
          </div>
        </div>
  );

  return (
    <article className="rounded-2xl border border-line bg-white p-3.5 shadow-card">
      {onToggle ? (
        <button
          type="button"
          onClick={() => onToggle(transaction.id)}
          className="w-full text-left"
          aria-expanded={expanded}
        >
          {summary}
        </button>
      ) : summary}
      {expanded && (
        <>
          <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3 border-t border-line pt-4 text-sm">
            <Detail label="Quantity" value={formatQuantity(transaction.quantity)} />
            <Detail label="Unit price" value={formatMoney(transaction.unitPrice, currency)} />
            <Detail label="Payment" value={transaction.paymentMethod || '—'} />
            <Detail label="Vendor" value={transaction.vendor || '—'} />
            <div className="col-span-2">
              <dt className="text-xs text-muted">Remarks</dt>
              <dd className="mt-0.5 whitespace-pre-wrap text-navy">{transaction.remarks || '—'}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-xs text-muted">Recorded</dt>
              <dd className="mt-0.5 text-navy">{formatTimestamp(transaction.createdAt)}</dd>
            </div>
          </dl>
          {(onEdit || onDelete) && (
            <div className="mt-4 grid grid-cols-2 gap-2">
              {onEdit && (
                <button
                  type="button"
                  onClick={() => onEdit(transaction)}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line text-sm font-semibold text-navy"
                >
                  <Pencil size={16} />
                  Edit
                </button>
              )}
              {onDelete && (
                <button
                  type="button"
                  onClick={() => onDelete(transaction)}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-red-200 text-sm font-semibold text-red-700"
                >
                  <Trash2 size={16} />
                  Delete
                </button>
              )}
            </div>
          )}
        </>
      )}
    </article>
  );
}

function Detail({ label, value }) {
  return (
    <div>
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-0.5 font-medium text-navy">{value}</dd>
    </div>
  );
}
