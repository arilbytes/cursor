import { eachDate, isISODate, todayISO } from './date.js';

export function roundMoney(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 0;
  return Math.round((number + Number.EPSILON) * 100) / 100;
}

export function calcTotal(quantity, unitPrice) {
  return roundMoney(roundMoney(quantity) * roundMoney(unitPrice));
}

export function sumAmounts(transactions) {
  return roundMoney(
    transactions.reduce((total, transaction) => total + Number(transaction.totalAmount || 0), 0),
  );
}

export function sumByCategory(transactions, category) {
  return sumAmounts(transactions.filter((transaction) => transaction.category === category));
}

export function matchesDateRange(date, from, to) {
  if (from && date < from) return false;
  if (to && date > to) return false;
  return true;
}

export function filterTransactions(transactions, filters = {}) {
  const search = String(filters.search || '').trim().toLowerCase();
  return transactions.filter((transaction) => {
    if (filters.category && filters.category !== 'all' && transaction.category !== filters.category) {
      return false;
    }
    if (filters.month && !String(transaction.date).startsWith(filters.month)) return false;
    if (!matchesDateRange(transaction.date, filters.from, filters.to)) return false;
    if (!search) return true;
    const haystack = `${transaction.itemName || ''} ${transaction.vendor || ''}`.toLowerCase();
    return haystack.includes(search);
  });
}

export function sortTransactions(transactions, order = 'newest') {
  return [...transactions].sort((left, right) => {
    const dateCompare = left.date < right.date ? -1 : left.date > right.date ? 1 : 0;
    const leftTime = left.createdAt || '';
    const rightTime = right.createdAt || '';
    const timeCompare = leftTime < rightTime ? -1 : leftTime > rightTime ? 1 : 0;
    const compare = dateCompare || timeCompare;
    return order === 'oldest' ? compare : -compare;
  });
}

export function groupByDate(transactions) {
  const totals = new Map();
  transactions.forEach((transaction) => {
    const current = totals.get(transaction.date) || 0;
    totals.set(transaction.date, current + Number(transaction.totalAmount || 0));
  });
  return totals;
}

export function highestSpendingDay(transactions) {
  const totals = groupByDate(transactions);
  let best = null;
  totals.forEach((total, date) => {
    const rounded = roundMoney(total);
    if (!best || rounded > best.total || (rounded === best.total && date > best.date)) {
      best = { date, total: rounded };
    }
  });
  return best;
}

export function inclusiveDayCount(from, to) {
  return Math.max(eachDate(from, to).length, 1);
}

export function averageDaily(total, from, to, now = new Date()) {
  if (!isISODate(from) || !isISODate(to) || from > to) return 0;
  const today = todayISO(now);
  const effectiveTo = to > today ? today : to;
  if (effectiveTo < from) return 0;
  const days = inclusiveDayCount(from, effectiveTo);
  return roundMoney(Number(total) / days);
}

export function buildChartSeries(transactions, from, to, now = new Date()) {
  if (!isISODate(from) || !isISODate(to) || from > to) return [];
  const today = todayISO(now);
  const end = to > today ? today : to;
  if (end < from) return [];
  const days = eachDate(from, end);
  const totals = groupByDate(transactions);
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  if (days.length > 62) {
    const buckets = new Map();
    days.forEach((date) => {
      const key = date.slice(0, 7);
      buckets.set(key, (buckets.get(key) || 0) + (totals.get(date) || 0));
    });
    return [...buckets.entries()].map(([key, total]) => ({
      key,
      label: monthNames[Number(key.slice(5, 7)) - 1] || key,
      total: roundMoney(total),
    }));
  }

  if (days.length <= 14) {
    return days.map((date) => ({
      key: date,
      label: String(Number(date.slice(-2))),
      total: roundMoney(totals.get(date) || 0),
    }));
  }

  const buckets = [];
  for (let index = 0; index < days.length; index += 7) {
    const slice = days.slice(index, index + 7);
    const total = slice.reduce((sum, date) => sum + (totals.get(date) || 0), 0);
    buckets.push({
      key: slice[0],
      label: `${Number(slice[0].slice(-2))}`,
      total: roundMoney(total),
    });
  }
  return buckets;
}

export function chartGrouping(from, to, now = new Date()) {
  if (!isISODate(from) || !isISODate(to) || from > to) return 'day';
  const end = to > todayISO(now) ? todayISO(now) : to;
  const count = eachDate(from, end).length;
  if (count > 62) return 'month';
  if (count > 14) return 'week';
  return 'day';
}

export function collectMonths(transactions, now = new Date()) {
  const months = new Set([todayISO(now).slice(0, 7)]);
  transactions.forEach((transaction) => {
    if (isISODate(transaction.date)) months.add(transaction.date.slice(0, 7));
  });
  return [...months].sort().reverse();
}
