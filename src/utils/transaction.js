import { calcTotal, roundMoney } from './calculations.js';
import { isISODate } from './date.js';
import { createId } from './id.js';

export const CATEGORIES = ['Tea', 'Food'];
export const PAYMENT_METHODS = ['Cash', 'UPI', 'Other'];

export function buildTransaction(input, existing = null) {
  const category = input.category;
  if (!CATEGORIES.includes(category)) {
    throw new Error('Category must be Tea or Food.');
  }
  if (!isISODate(input.date)) {
    throw new Error('Enter a valid date.');
  }
  const itemName = String(input.itemName || '').trim();
  if (!itemName) throw new Error('Enter the item name.');

  const quantity = roundMoney(input.quantity);
  const unitPrice = roundMoney(input.unitPrice);
  if (!(quantity > 0)) throw new Error('Enter a quantity greater than zero.');
  if (!(unitPrice >= 0)) throw new Error('Enter a valid price.');

  const now = new Date().toISOString();
  return {
    id: existing?.id || createId(),
    date: input.date,
    category,
    itemName: itemName.slice(0, 80),
    quantity,
    unitPrice,
    totalAmount: calcTotal(quantity, unitPrice),
    vendor: String(input.vendor || '').trim().slice(0, 80),
    remarks: String(input.remarks || '').trim().slice(0, 240),
    paymentMethod: PAYMENT_METHODS.includes(input.paymentMethod) ? input.paymentMethod : 'Cash',
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };
}

export function restoreTransaction(raw, index = 0) {
  if (!raw || typeof raw !== 'object') {
    throw new Error(`Record ${index + 1} is invalid.`);
  }
  const label = `Record ${index + 1}`;
  if (!isISODate(raw.date)) throw new Error(`${label} has an invalid date.`);
  if (!CATEGORIES.includes(raw.category)) throw new Error(`${label} has an invalid category.`);

  const itemName = String(raw.itemName || '').trim();
  if (!itemName) throw new Error(`${label} is missing an item name.`);

  const quantity = Number(raw.quantity);
  const unitPrice = Number(raw.unitPrice);
  if (!(quantity > 0) || !Number.isFinite(quantity)) {
    throw new Error(`${label} has an invalid quantity.`);
  }
  if (!(unitPrice >= 0) || !Number.isFinite(unitPrice)) {
    throw new Error(`${label} has an invalid price.`);
  }

  const storedTotal = Number(raw.totalAmount);
  const id = String(raw.id || '').trim() || createId();
  return {
    id,
    date: raw.date,
    category: raw.category,
    itemName: itemName.slice(0, 80),
    quantity: roundMoney(quantity),
    unitPrice: roundMoney(unitPrice),
    totalAmount: Number.isFinite(storedTotal) ? roundMoney(storedTotal) : calcTotal(quantity, unitPrice),
    vendor: String(raw.vendor || '').slice(0, 80),
    remarks: String(raw.remarks || '').slice(0, 240),
    paymentMethod: PAYMENT_METHODS.includes(raw.paymentMethod) ? raw.paymentMethod : 'Cash',
    createdAt: typeof raw.createdAt === 'string' && raw.createdAt ? raw.createdAt : new Date().toISOString(),
    updatedAt: typeof raw.updatedAt === 'string' && raw.updatedAt
      ? raw.updatedAt
      : (typeof raw.createdAt === 'string' && raw.createdAt ? raw.createdAt : new Date().toISOString()),
  };
}
