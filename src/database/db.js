import localforage from 'localforage';

const DB_NAME = 'office_expense_register';

const transactionsStore = localforage.createInstance({
  name: DB_NAME,
  storeName: 'transactions',
  description: 'Office tea and food expense transactions',
});

const settingsStore = localforage.createInstance({
  name: DB_NAME,
  storeName: 'settings',
  description: 'Office expense register settings',
});

export const DEFAULT_SETTINGS = {
  organisationName: 'Office Expense Register',
  currency: 'INR',
};

let driverReady = null;

async function ensureDriver() {
  if (!driverReady) {
    driverReady = Promise.all([
      transactionsStore.setDriver([localforage.INDEXEDDB, localforage.LOCALSTORAGE]),
      settingsStore.setDriver([localforage.INDEXEDDB, localforage.LOCALSTORAGE]),
    ]).catch((error) => {
      driverReady = null;
      throw error;
    });
  }
  await driverReady;
}

function normaliseSettings(settings) {
  return {
    organisationName: String(settings?.organisationName || DEFAULT_SETTINGS.organisationName).trim().slice(0, 80)
      || DEFAULT_SETTINGS.organisationName,
    currency: settings?.currency || DEFAULT_SETTINGS.currency,
  };
}

export async function initializeDatabase() {
  await ensureDriver();
  const existing = await settingsStore.getItem('app');
  if (!existing) {
    await settingsStore.setItem('app', DEFAULT_SETTINGS);
    return { ...DEFAULT_SETTINGS };
  }
  return normaliseSettings(existing);
}

export async function getSettings() {
  await ensureDriver();
  return normaliseSettings(await settingsStore.getItem('app'));
}

export async function saveSettings(settings) {
  await ensureDriver();
  const next = normaliseSettings(settings);
  await settingsStore.setItem('app', next);
  return next;
}

export async function addTransaction(transaction) {
  await ensureDriver();
  if (!transaction?.id) throw new Error('Transaction id is required.');
  const existing = await transactionsStore.getItem(transaction.id);
  if (existing) throw new Error('A transaction with this id already exists.');
  await transactionsStore.setItem(transaction.id, transaction);
  return transaction;
}

export async function getAllTransactions() {
  await ensureDriver();
  const items = [];
  await transactionsStore.iterate((value) => {
    if (value?.id) items.push(value);
  });
  return items;
}

export async function getTransactionById(id) {
  await ensureDriver();
  return transactionsStore.getItem(id);
}

export async function updateTransaction(transaction) {
  await ensureDriver();
  if (!transaction?.id) throw new Error('Transaction id is required.');
  const existing = await transactionsStore.getItem(transaction.id);
  if (!existing) throw new Error('That entry could not be found.');
  const next = {
    ...transaction,
    id: existing.id,
    createdAt: existing.createdAt,
  };
  await transactionsStore.setItem(transaction.id, next);
  return next;
}

export async function deleteTransaction(id) {
  await ensureDriver();
  const existing = await transactionsStore.getItem(id);
  if (!existing) throw new Error('That entry could not be found.');
  await transactionsStore.removeItem(id);
}

export async function exportDatabase() {
  const [transactions, settings] = await Promise.all([getAllTransactions(), getSettings()]);
  return { transactions, settings };
}

export async function importDatabase({ transactions, settings }) {
  await ensureDriver();
  const previousTransactions = await getAllTransactions();
  const previousSettings = await getSettings();
  const ids = new Set();
  transactions.forEach((transaction) => {
    if (!transaction?.id) throw new Error('A backup record is missing its id.');
    if (ids.has(transaction.id)) throw new Error(`Backup contains a duplicate id (${transaction.id}).`);
    ids.add(transaction.id);
  });

  try {
    await transactionsStore.clear();
    for (const transaction of transactions) {
      await transactionsStore.setItem(transaction.id, transaction);
    }
    if (settings) await saveSettings(settings);
  } catch (error) {
    await transactionsStore.clear();
    for (const transaction of previousTransactions) {
      await transactionsStore.setItem(transaction.id, transaction);
    }
    await saveSettings(previousSettings);
    throw error;
  }

  return getAllTransactions();
}

export async function clearDatabase() {
  await ensureDriver();
  await transactionsStore.clear();
}

export function isUsingIndexedDB() {
  return transactionsStore.driver() === localforage.INDEXEDDB;
}
