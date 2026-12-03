import { sumAmounts, sumByCategory } from './calculations.js';
import { CURRENCIES } from './currency.js';
import { restoreTransaction } from './transaction.js';

const CSV_COLUMNS = [
  'id',
  'date',
  'category',
  'itemName',
  'quantity',
  'unitPrice',
  'totalAmount',
  'vendor',
  'remarks',
  'paymentMethod',
  'createdAt',
  'updatedAt',
];

function csvEscape(value) {
  const text = value == null ? '' : String(value);
  if (/[",\n\r]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

export function transactionsToCsv(transactions) {
  const lines = [CSV_COLUMNS.join(',')];
  transactions.forEach((transaction) => {
    lines.push(CSV_COLUMNS.map((column) => csvEscape(transaction[column])).join(','));
  });
  return `\uFEFF${lines.join('\r\n')}`;
}

export function monthlyReportToCsv(transactions, month, currency = 'INR') {
  const rows = transactions.filter((transaction) => String(transaction.date).startsWith(month));
  const tea = sumByCategory(rows, 'Tea');
  const food = sumByCategory(rows, 'Food');
  const summary = [
    `Monthly report,${csvEscape(month)}`,
    `Currency,${csvEscape(currency)}`,
    `Transactions,${rows.length}`,
    `Tea total,${tea}`,
    `Food total,${food}`,
    `Grand total,${sumAmounts(rows)}`,
    '',
  ];
  return `\uFEFF${summary.join('\r\n')}\r\n${transactionsToCsv(rows).replace(/^\uFEFF/, '')}`;
}

export function buildBackup(transactions, settings) {
  return {
    version: 1,
    app: 'office_expense_register',
    exportedAt: new Date().toISOString(),
    settings: {
      organisationName: settings.organisationName,
      currency: settings.currency,
    },
    transactions,
  };
}

export function parseBackup(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('That file is not valid JSON.');
  }
  if (!data || typeof data !== 'object' || !Array.isArray(data.transactions)) {
    throw new Error('Backup file is missing a transactions list.');
  }

  const transactions = data.transactions.map((transaction, index) => restoreTransaction(transaction, index));
  const seen = new Set();
  transactions.forEach((transaction) => {
    if (seen.has(transaction.id)) {
      throw new Error(`Backup contains a duplicate id (${transaction.id}).`);
    }
    seen.add(transaction.id);
  });

  let settings = null;
  if (data.settings && typeof data.settings === 'object') {
    const currency = CURRENCIES.some((item) => item.code === data.settings.currency)
      ? data.settings.currency
      : 'INR';
    const organisationName = String(data.settings.organisationName || 'Office Expense Register').trim().slice(0, 80);
    settings = {
      organisationName: organisationName || 'Office Expense Register',
      currency,
    };
  }

  return {
    transactions,
    settings,
    exportedAt: typeof data.exportedAt === 'string' ? data.exportedAt : null,
  };
}
