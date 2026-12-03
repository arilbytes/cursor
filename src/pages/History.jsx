import { Search, SlidersHorizontal } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ConfirmationDialog } from '../components/ConfirmationDialog.jsx';
import { EmptyState } from '../components/EmptyState.jsx';
import { PageHeader } from '../components/PageHeader.jsx';
import { useToast } from '../components/Toast.jsx';
import { TransactionCard } from '../components/TransactionCard.jsx';
import { fieldClass } from '../components/FormField.jsx';
import { useTransactions } from '../hooks/useTransactions.js';
import { collectMonths, filterTransactions, sortTransactions } from '../utils/calculations.js';
import { formatDisplayDate, formatMonth } from '../utils/date.js';
import { formatMoney } from '../utils/currency.js';

export function History() {
  const navigate = useNavigate();
  const notify = useToast();
  const { transactions, settings, deleteTransaction } = useTransactions();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [month, setMonth] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [order, setOrder] = useState('newest');
  const [showFilters, setShowFilters] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const months = useMemo(() => collectMonths(transactions), [transactions]);
  const visible = useMemo(() => sortTransactions(filterTransactions(transactions, {
    search,
    category,
    month,
    from,
    to,
  }), order), [transactions, search, category, month, from, to, order]);

  const filtersActive = Boolean(search || category !== 'all' || month || from || to || order !== 'newest');

  function clearFilters() {
    setSearch('');
    setCategory('all');
    setMonth('');
    setFrom('');
    setTo('');
    setOrder('newest');
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await deleteTransaction(pendingDelete.id);
      if (expandedId === pendingDelete.id) setExpandedId(null);
      setPendingDelete(null);
      notify({ type: 'success', message: 'Entry deleted.' });
    } catch (error) {
      notify({ type: 'error', message: error?.message || 'The entry could not be deleted.' });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <PageHeader title="History" subtitle={`${visible.length} ${visible.length === 1 ? 'entry' : 'entries'}`} />

      <div className="space-y-3">
        <div className="relative">
          <Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search item or vendor"
            aria-label="Search by item name or vendor"
            className={`${fieldClass} pl-10`}
          />
        </div>

        <div className="flex gap-2">
          {['all', 'Tea', 'Food'].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setCategory(value)}
              className={`h-10 flex-1 rounded-xl text-sm font-semibold ${category === value ? 'bg-primary text-white' : 'border border-line bg-white text-navy'}`}
              aria-pressed={category === value}
            >
              {value === 'all' ? 'All' : value}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setShowFilters((current) => !current)}
            className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-line bg-white text-sm font-semibold text-navy"
            aria-expanded={showFilters}
          >
            <SlidersHorizontal size={16} />
            Date & sort
          </button>
          <button
            type="button"
            onClick={() => setOrder((current) => (current === 'newest' ? 'oldest' : 'newest'))}
            className="h-10 rounded-xl border border-line bg-white px-3 text-sm font-semibold text-navy"
          >
            {order === 'newest' ? 'Newest' : 'Oldest'}
          </button>
        </div>

        {showFilters && (
          <div className="space-y-3 rounded-2xl border border-line bg-white p-4">
            <label className="block text-sm font-medium text-navy">
              Month
              <select
                value={month}
                onChange={(event) => setMonth(event.target.value)}
                className={`${fieldClass} mt-1.5`}
              >
                <option value="">All months</option>
                {months.map((value) => (
                  <option key={value} value={value}>{formatMonth(value)}</option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm font-medium text-navy">
                From
                <input type="date" value={from} onChange={(event) => setFrom(event.target.value)} className={`${fieldClass} mt-1.5`} />
              </label>
              <label className="block text-sm font-medium text-navy">
                To
                <input type="date" value={to} onChange={(event) => setTo(event.target.value)} className={`${fieldClass} mt-1.5`} />
              </label>
            </div>
            <p className="text-xs leading-5 text-muted">Month and date range are applied together.</p>
            {filtersActive && (
              <button type="button" onClick={clearFilters} className="text-sm font-semibold text-primary">
                Clear filters
              </button>
            )}
          </div>
        )}
      </div>

      <div className="mt-4">
        {transactions.length === 0 ? (
          <EmptyState
            title="No entries yet"
            message="Saved tea and food expenses will be listed here."
            actionLabel="Add first entry"
            onAction={() => navigate('/add')}
          />
        ) : visible.length === 0 ? (
          <EmptyState
            title="No matching entries"
            message="Try another item, vendor, category or date."
            actionLabel="Clear filters"
            onAction={clearFilters}
          />
        ) : (
          <div className="space-y-3">
            {visible.map((transaction) => (
              <TransactionCard
                key={transaction.id}
                transaction={transaction}
                currency={settings.currency}
                expanded={expandedId === transaction.id}
                onToggle={(id) => setExpandedId((current) => (current === id ? null : id))}
                onEdit={(item) => navigate(`/add?id=${item.id}`)}
                onDelete={setPendingDelete}
              />
            ))}
          </div>
        )}
      </div>

      <ConfirmationDialog
        open={Boolean(pendingDelete)}
        title="Delete this entry?"
        message={pendingDelete
          ? `${pendingDelete.itemName} · ${formatDisplayDate(pendingDelete.date)} · ${formatMoney(pendingDelete.totalAmount, settings.currency)} will be removed from this device.`
          : ''}
        confirmLabel="Delete"
        tone="danger"
        busy={deleting}
        onClose={() => { if (!deleting) setPendingDelete(null); }}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
