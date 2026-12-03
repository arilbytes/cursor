import 'fake-indexeddb/auto';
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import {
  addTransaction,
  clearDatabase,
  deleteTransaction,
  exportDatabase,
  getAllTransactions,
  getTransactionById,
  importDatabase,
  initializeDatabase,
  isUsingIndexedDB,
  updateTransaction,
} from '../src/database/db.js';

const original = {
  id: 'tx-1',
  date: '2026-12-01',
  category: 'Tea',
  itemName: 'Tea',
  quantity: 10,
  unitPrice: 10,
  totalAmount: 100,
  vendor: 'Local Shop',
  remarks: '',
  paymentMethod: 'Cash',
  createdAt: '2026-12-01T08:00:00.000Z',
  updatedAt: '2026-12-01T08:00:00.000Z',
};

beforeEach(async () => {
  await initializeDatabase();
  await clearDatabase();
});

test('records persist in IndexedDB and are not overwritten by a second insert', async () => {
  assert.equal(isUsingIndexedDB(), true);
  await addTransaction(original);
  await assert.rejects(addTransaction(original), /already exists/);
  const stored = await getTransactionById('tx-1');
  assert.equal(stored.date, '2026-12-01');
  assert.equal(stored.totalAmount, 100);
  assert.equal((await getAllTransactions()).length, 1);
});

test('editing keeps the original id and created time', async () => {
  await addTransaction(original);
  const saved = await updateTransaction({
    ...original,
    itemName: 'Green Tea',
    totalAmount: 80,
    createdAt: '2099-01-01T00:00:00.000Z',
    updatedAt: '2026-12-02T08:00:00.000Z',
  });
  assert.equal(saved.id, 'tx-1');
  assert.equal(saved.createdAt, original.createdAt);
  assert.equal(saved.itemName, 'Green Tea');
  assert.equal((await getAllTransactions()).length, 1);
});

test('delete removes one record and clear removes the register', async () => {
  await addTransaction(original);
  await addTransaction({ ...original, id: 'tx-2', itemName: 'Lunch', category: 'Food' });
  await deleteTransaction('tx-1');
  assert.deepEqual((await getAllTransactions()).map((row) => row.id), ['tx-2']);
  await clearDatabase();
  assert.equal((await getAllTransactions()).length, 0);
});

test('import restores original records and dates', async () => {
  await addTransaction(original);
  const restored = {
    ...original,
    id: 'backup-9',
    date: '2025-01-15',
    itemName: 'Archived tea',
    totalAmount: 55,
    createdAt: '2025-01-15T10:00:00.000Z',
  };
  await importDatabase({
    transactions: [restored],
    settings: { organisationName: 'Restored Office', currency: 'INR' },
  });
  const exported = await exportDatabase();
  assert.equal(exported.transactions.length, 1);
  assert.equal(exported.transactions[0].id, 'backup-9');
  assert.equal(exported.transactions[0].date, '2025-01-15');
  assert.equal(exported.transactions[0].createdAt, '2025-01-15T10:00:00.000Z');
  assert.equal(exported.transactions[0].totalAmount, 55);
  assert.equal(exported.settings.organisationName, 'Restored Office');
});
