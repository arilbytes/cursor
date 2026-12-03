import { useMemo, useState } from 'react';
import { BarChart, ExpenseChart } from '../components/ExpenseChart.jsx';
import { PageHeader } from '../components/PageHeader.jsx';
import { SummaryCard } from '../components/SummaryCard.jsx';
import { useTransactions } from '../hooks/useTransactions.js';
import {
  averageDaily,
  buildChartSeries,
  chartGrouping,
  filterTransactions,
  highestSpendingDay,
  sumAmounts,
  sumByCategory,
} from '../utils/calculations.js';
import { formatMoney } from '../utils/currency.js';
import { formatDisplayDate, isISODate, periodRange } from '../utils/date.js';
import { CalendarRange, ChartColumn, Coffee, Scale, UtensilsCrossed } from 'lucide-react';

const PRESETS = [
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'This week' },
  { id: 'month', label: 'This month' },
  { id: 'year', label: 'This year' },
  { id: 'custom', label: 'Custom' },
];

export function Reports() {
  const { transactions, settings } = useTransactions();
  const currency = settings.currency;
  const initial = periodRange('month');
  const [preset, setPreset] = useState('month');
  const [from, setFrom] = useState(initial.from);
  const [to, setTo] = useState(initial.to);

  const fixed = useMemo(() => ({
    today: sumAmounts(filterTransactions(transactions, periodRange('today'))),
    week: sumAmounts(filterTransactions(transactions, periodRange('week'))),
    month: sumAmounts(filterTransactions(transactions, periodRange('month'))),
  }), [transactions]);

  const rangeReady = isISODate(from) && isISODate(to) && from <= to;
  const ranged = useMemo(() => {
    if (!rangeReady) return [];
    return filterTransactions(transactions, { from, to });
  }, [transactions, from, to, rangeReady]);

  const analysis = useMemo(() => {
    const total = sumAmounts(ranged);
    return {
      total,
      count: ranged.length,
      tea: sumByCategory(ranged, 'Tea'),
      food: sumByCategory(ranged, 'Food'),
      highest: highestSpendingDay(ranged),
      average: averageDaily(total, from, to),
      series: buildChartSeries(ranged, from, to),
    };
  }, [ranged, from, to]);

  function choosePreset(next) {
    setPreset(next);
    if (next !== 'custom') {
      const range = periodRange(next);
      setFrom(range.from);
      setTo(range.to);
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Reports" subtitle="Spending calculated from saved entries." />

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <SummaryCard label="Today" value={formatMoney(fixed.today, currency)} hint="Daily expenditure" icon={CalendarRange} />
        <SummaryCard label="This week" value={formatMoney(fixed.week, currency)} hint="Monday to today" icon={ChartColumn} />
        <SummaryCard label="This month" value={formatMoney(fixed.month, currency)} hint="Month to date" icon={Scale} />
      </section>

      <section className="rounded-2xl border border-line bg-white p-4 shadow-card">
        <h2 className="text-sm font-semibold text-navy">Date range</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {PRESETS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => choosePreset(item.id)}
              className={`h-10 rounded-xl px-3 text-sm font-semibold ${preset === item.id ? 'bg-primary text-white' : 'border border-line bg-background text-navy'}`}
              aria-pressed={preset === item.id}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <label className="text-sm font-medium text-navy">
            From
            <input
              type="date"
              value={from}
              onChange={(event) => {
                setPreset('custom');
                setFrom(event.target.value);
              }}
              className="mt-1.5 h-12 w-full rounded-xl border border-line px-3"
            />
          </label>
          <label className="text-sm font-medium text-navy">
            To
            <input
              type="date"
              value={to}
              onChange={(event) => {
                setPreset('custom');
                setTo(event.target.value);
              }}
              className="mt-1.5 h-12 w-full rounded-xl border border-line px-3"
            />
          </label>
        </div>
        {!rangeReady && <p className="mt-2 text-sm text-red-700">Choose a start date that is on or before the end date.</p>}
      </section>

      {rangeReady && (
        <>
          <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <SummaryCard label="Period total" value={formatMoney(analysis.total, currency)} hint={`${formatDisplayDate(from)} – ${formatDisplayDate(to)}`} icon={Scale} />
            <SummaryCard label="Transactions" value={String(analysis.count)} hint="In selected range" icon={ChartColumn} />
            <SummaryCard label="Tea" value={formatMoney(analysis.tea, currency)} hint="Selected range" icon={Coffee} />
            <SummaryCard label="Food" value={formatMoney(analysis.food, currency)} hint="Selected range" icon={UtensilsCrossed} />
          </section>

          <section className="grid gap-3 lg:grid-cols-2">
            <article className="rounded-2xl border border-line bg-white p-4 shadow-card">
              <h2 className="text-base font-semibold text-navy">Spending over time</h2>
              <p className="mt-1 text-xs text-muted">
                {chartGrouping(from, to) === 'month' ? 'Grouped by month' : chartGrouping(from, to) === 'week' ? 'Grouped by week' : 'Daily totals'}
              </p>
              <div className="mt-4">
                <BarChart series={analysis.series} currency={currency} />
              </div>
            </article>
            <ExpenseChart tea={analysis.tea} food={analysis.food} currency={currency} caption="Selected range" />
          </section>

          <section className="grid gap-3 sm:grid-cols-2">
            <article className="rounded-2xl border border-line bg-white p-4 shadow-card">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Highest spending day</p>
              {analysis.highest ? (
                <>
                  <p className="mt-2 text-xl font-semibold text-navy">{formatMoney(analysis.highest.total, currency)}</p>
                  <p className="mt-1 text-sm text-muted">{formatDisplayDate(analysis.highest.date)}</p>
                </>
              ) : (
                <p className="mt-2 text-sm text-muted">No spending in this range.</p>
              )}
            </article>
            <article className="rounded-2xl border border-line bg-white p-4 shadow-card">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Average daily expenditure</p>
              <p className="mt-2 text-xl font-semibold text-navy">{formatMoney(analysis.average, currency)}</p>
              <p className="mt-1 text-sm text-muted">Spread across elapsed days in the range.</p>
            </article>
          </section>
        </>
      )}
    </div>
  );
}
