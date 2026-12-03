import assert from 'node:assert/strict';
import test from 'node:test';
import { buildBackup, monthlyReportToCsv, parseBackup, transactionsToCsv } from '../src/utils/export.js';

const record = {
  id: 'abc-1',
  date: '2026-12-01',
  category: 'Tea',
  itemName: 'Masala Tea',
  quantity: 10,
  unitPrice: 12,
  totalAmount: 120,
  vendor: 'Sharma, "Local"',
  remarks: 'Morning\nround',
  paymentMethod: 'UPI',
  createdAt: '2026-12-01T08:15:00.000Z',
  updatedAt: '2026-12-01T08:15:00.000Z',
};

test('csv escapes commas, quotes and line breaks', () => {
  const csv = transactionsToCsv([record]);
  assert.ok(csv.startsWith('\uFEFF'));
  assert.match(csv, /"Sharma, ""Local"""/);
  assert.match(csv, /"Morning\r?\nround"/);
  assert.match(csv, /abc-1,2026-12-01,Tea/);
});

test('monthly report keeps a summary and the original rows', () => {
  const csv = monthlyReportToCsv([record], '2026-12', 'INR');
  assert.match(csv, /Monthly report,2026-12/);
  assert.match(csv, /Grand total,120/);
  assert.match(csv, /Masala Tea/);
});

test('json backup restores original ids, dates and totals', () => {
  const backup = buildBackup([record], { organisationName: 'North Office', currency: 'INR' });
  const parsed = parseBackup(JSON.stringify({
    ...backup,
    transactions: [{ ...record, totalAmount: 99 }],
  }));
  assert.equal(parsed.transactions[0].id, 'abc-1');
  assert.equal(parsed.transactions[0].date, '2026-12-01');
  assert.equal(parsed.transactions[0].createdAt, record.createdAt);
  assert.equal(parsed.transactions[0].totalAmount, 99);
  assert.equal(parsed.settings.organisationName, 'North Office');
});

test('invalid backups are rejected', () => {
  assert.throws(() => parseBackup('{'), /valid JSON/);
  assert.throws(() => parseBackup(JSON.stringify({ transactions: [{ ...record, date: '03-12-2026' }] })), /invalid date/);
});
