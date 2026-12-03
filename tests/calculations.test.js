import assert from 'node:assert/strict';
import test from 'node:test';
import {
  averageDaily,
  buildChartSeries,
  calcTotal,
  chartGrouping,
  filterTransactions,
  highestSpendingDay,
  sortTransactions,
  sumAmounts,
  sumByCategory,
} from '../src/utils/calculations.js';

const now = new Date(2026, 11, 3);

const rows = [
  { id: '1', date: '2026-12-01', category: 'Tea', itemName: 'Tea', vendor: 'Local Shop', totalAmount: 100, createdAt: '2026-12-01T08:00:00.000Z' },
  { id: '2', date: '2026-12-01', category: 'Food', itemName: 'Samosa', vendor: 'Canteen', totalAmount: 40, createdAt: '2026-12-01T09:00:00.000Z' },
  { id: '3', date: '2026-12-03', category: 'Tea', itemName: 'Coffee', vendor: 'Cafe', totalAmount: 60, createdAt: '2026-12-03T04:00:00.000Z' },
  { id: '4', date: '2026-11-30', category: 'Food', itemName: 'Lunch', vendor: 'Local Shop', totalAmount: 250, createdAt: '2026-11-30T04:00:00.000Z' },
];

test('total is quantity times unit price, rounded to paise', () => {
  assert.equal(calcTotal(10, 10), 100);
  assert.equal(calcTotal(3, 12.5), 37.5);
  assert.equal(calcTotal('2.5', '10.25'), 25.63);
});

test('category and date filters combine with search', () => {
  const tea = filterTransactions(rows, { category: 'Tea', from: '2026-12-01', to: '2026-12-03' });
  assert.deepEqual(tea.map((row) => row.id), ['1', '3']);
  const shop = filterTransactions(rows, { search: 'local shop', month: '2026-12' });
  assert.deepEqual(shop.map((row) => row.id), ['1']);
});

test('newest sort uses date, then created time', () => {
  const sorted = sortTransactions(rows, 'newest');
  assert.deepEqual(sorted.map((row) => row.id), ['3', '2', '1', '4']);
});

test('totals, highest day and average use stored amounts', () => {
  const december = filterTransactions(rows, { from: '2026-12-01', to: '2026-12-03' });
  assert.equal(sumAmounts(december), 200);
  assert.equal(sumByCategory(december, 'Tea'), 160);
  assert.deepEqual(highestSpendingDay(december), { date: '2026-12-01', total: 140 });
  assert.equal(averageDaily(200, '2026-12-01', '2026-12-03', now), 66.67);
});

test('long ranges group into months and short ranges stay daily', () => {
  const daily = buildChartSeries(rows, '2026-12-01', '2026-12-03', now);
  assert.equal(daily.length, 3);
  assert.equal(daily[0].total, 140);
  assert.equal(chartGrouping('2026-01-01', '2026-12-03', now), 'month');
  const monthly = buildChartSeries(rows, '2026-01-01', '2026-12-03', now);
  assert.equal(monthly.at(-1).label, 'Dec');
  assert.equal(monthly.at(-1).total, 200);
});
