import { Coffee, ReceiptText, UtensilsCrossed, Wallet } from 'lucide-react';
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState.jsx';
import { ExpenseChart } from '../components/ExpenseChart.jsx';
import { Header } from '../components/Header.jsx';
import { SummaryCard } from '../components/SummaryCard.jsx';
import { TransactionCard } from '../components/TransactionCard.jsx';
import { useTransactions } from '../hooks/useTransactions.js';
import { filterTransactions, sumAmounts, sumByCategory, sortTransactions } from '../utils/calculations.js';
import { formatMoney } from '../utils/currency.js';
import { periodRange, todayISO } from '../utils/date.js';

export function Dashboard() {
  const navigate = useNavigate();
  const { transactions, settings } = useTransactions();
  const currency = settings.currency;
  const today = todayISO();
  const monthRange = periodRange('month');

  const totals = useMemo(() => {
    const todayRows = filterTransactions(transactions, { from: today, to: today });
    const monthRows = filterTransactions(transactions, { from: monthRange.from, to: monthRange.to });
    return {
      total: sumAmounts(transactions),
      tea: sumByCategory(transactions, 'Tea'),
      food: sumByCategory(transactions, 'Food'),
      count: transactions.length,
      todayTotal: sumAmounts(todayRows),
      todayCount: todayRows.length,
      monthTotal: sumAmounts(monthRows),
      monthCount: monthRows.length,
      monthTea: sumByCategory(monthRows, 'Tea'),
      monthFood: sumByCategory(monthRows, 'Food'),
    };
  }, [transactions, today, monthRange.from, monthRange.to]);

  const recent = sortTransactions(transactions, 'newest').slice(0, 5);

  return (
    <div className="space-y-5">
      <Header organisationName={settings.organisationName} />

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Summary">
        <SummaryCard label="Total expenses" value={formatMoney(totals.total, currency)} hint="All records" icon={Wallet} />
        <SummaryCard label="Tea expenses" value={formatMoney(totals.tea, currency)} hint="All records" icon={Coffee} />
        <SummaryCard label="Food expenses" value={formatMoney(totals.food, currency)} hint="All records" icon={UtensilsCrossed} />
        <SummaryCard label="Entries" value={String(totals.count)} hint="All records" icon={ReceiptText} />
      </section>

      {transactions.length === 0 ? (
        <EmptyState
          title="No expenses yet"
          message="Start the register with today’s tea, snacks or meals. Everything stays on this device."
          actionLabel="Add first entry"
          onAction={() => navigate('/add')}
        />
      ) : (
        <>
          <section className="grid gap-3 lg:grid-cols-5">
            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-2 lg:grid-cols-1">
              <article className="rounded-2xl border border-line bg-white p-4 shadow-card">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">Today</p>
                <p className="mt-2 text-2xl font-semibold tracking-tight text-navy">{formatMoney(totals.todayTotal, currency)}</p>
                <p className="mt-1 text-sm text-muted">{totals.todayCount} {totals.todayCount === 1 ? 'entry' : 'entries'}</p>
              </article>
              <article className="rounded-2xl border border-line bg-white p-4 shadow-card">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">This month</p>
                <p className="mt-2 text-2xl font-semibold tracking-tight text-navy">{formatMoney(totals.monthTotal, currency)}</p>
                <p className="mt-1 text-sm text-muted">{totals.monthCount} {totals.monthCount === 1 ? 'entry' : 'entries'}</p>
              </article>
            </div>
            <div className="lg:col-span-3">
              <ExpenseChart
                tea={totals.monthTea}
                food={totals.monthFood}
                currency={currency}
                caption="This month"
              />
            </div>
          </section>

          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-semibold text-navy">Recent transactions</h2>
              <button
                type="button"
                onClick={() => navigate('/history')}
                className="text-sm font-semibold text-primary"
              >
                View all
              </button>
            </div>
            <div className="space-y-3">
              {recent.map((transaction) => (
                <TransactionCard
                  key={transaction.id}
                  transaction={transaction}
                  currency={currency}
                  expanded={false}
                />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
