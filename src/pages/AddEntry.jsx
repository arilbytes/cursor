import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { FormField, fieldClass } from '../components/FormField.jsx';
import { PageHeader } from '../components/PageHeader.jsx';
import { useToast } from '../components/Toast.jsx';
import { useTransactions } from '../hooks/useTransactions.js';
import { calcTotal } from '../utils/calculations.js';
import { formatMoney, formatQuantity } from '../utils/currency.js';
import { isISODate, todayISO } from '../utils/date.js';
import { CATEGORIES, PAYMENT_METHODS } from '../utils/transaction.js';

const emptyForm = () => ({
  date: todayISO(),
  category: 'Tea',
  itemName: '',
  quantity: '1',
  unitPrice: '',
  vendor: '',
  remarks: '',
  paymentMethod: 'Cash',
});

function sanitizeDecimal(value) {
  const cleaned = value.replace(/[^\d.]/g, '');
  const [whole, ...rest] = cleaned.split('.');
  if (rest.length === 0) return whole;
  return `${whole}.${rest.join('').slice(0, 2)}`;
}

function validate(form) {
  const errors = {};
  if (!isISODate(form.date)) errors.date = 'Choose a valid date.';
  if (!CATEGORIES.includes(form.category)) errors.category = 'Choose Tea or Food.';
  if (!form.itemName.trim()) errors.itemName = 'Enter the item name.';
  if (!(Number(form.quantity) > 0)) errors.quantity = 'Enter a quantity greater than zero.';
  if (form.unitPrice === '' || !(Number(form.unitPrice) >= 0)) errors.unitPrice = 'Enter the price per unit.';
  return errors;
}

export function AddEntry() {
  const navigate = useNavigate();
  const notify = useToast();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('id');
  const { transactions, settings, ready, addTransaction, updateTransaction } = useTransactions();
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [missing, setMissing] = useState(false);
  const [saving, setSaving] = useState(false);
  const hydrated = useRef(false);
  const itemRef = useRef(null);

  useEffect(() => {
    hydrated.current = false;
    setMissing(false);
  }, [editId]);

  useEffect(() => {
    if (!ready || !editId || hydrated.current) return;
    hydrated.current = true;
    const existing = transactions.find((item) => item.id === editId);
    if (!existing) {
      setMissing(true);
      return;
    }
    setForm({
      date: existing.date,
      category: existing.category,
      itemName: existing.itemName,
      quantity: String(existing.quantity),
      unitPrice: String(existing.unitPrice),
      vendor: existing.vendor || '',
      remarks: existing.remarks || '',
      paymentMethod: existing.paymentMethod || 'Cash',
    });
  }, [ready, editId, transactions]);

  const total = useMemo(
    () => calcTotal(form.quantity || 0, form.unitPrice || 0),
    [form.quantity, form.unitPrice],
  );

  function updateField(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  async function onSubmit(event) {
    event.preventDefault();
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      const first = Object.keys(nextErrors)[0];
      document.getElementById(first)?.focus();
      return;
    }

    setSaving(true);
    try {
      if (editId) {
        await updateTransaction(editId, form);
        notify({ type: 'success', message: 'Entry updated.' });
        navigate('/history');
      } else {
        await addTransaction(form);
        notify({ type: 'success', message: 'Entry saved.' });
        setForm(emptyForm());
        itemRef.current?.focus();
      }
    } catch (error) {
      notify({ type: 'error', message: error?.message || 'The entry could not be saved.' });
    } finally {
      setSaving(false);
    }
  }

  if (missing) {
    return (
      <div>
        <PageHeader title="Entry not found" subtitle="It may have been deleted from this device." />
        <button type="button" onClick={() => navigate('/history')} className="h-12 rounded-xl bg-primary px-4 text-sm font-semibold text-white">
          Back to history
        </button>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={editId ? 'Edit entry' : 'Add entry'}
        subtitle="Quantity times unit price is saved as the total."
      />
      <form onSubmit={onSubmit} className="space-y-4 lg:max-w-xl" noValidate>
        <FormField id="date" label="Date" error={errors.date}>
          <input
            id="date"
            type="date"
            value={form.date}
            onChange={(event) => updateField('date', event.target.value)}
            className={fieldClass}
            aria-invalid={Boolean(errors.date)}
            aria-describedby={errors.date ? 'date-error' : undefined}
            required
          />
        </FormField>

        <fieldset>
          <legend className="mb-1.5 text-sm font-medium text-navy">Category</legend>
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-white p-1 border border-line">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => updateField('category', category)}
                className={`h-11 rounded-lg text-sm font-semibold ${form.category === category ? 'bg-primary text-white' : 'text-navy'}`}
                aria-pressed={form.category === category}
              >
                {category}
              </button>
            ))}
          </div>
        </fieldset>

        <FormField id="itemName" label="Item name" error={errors.itemName}>
          <input
            ref={itemRef}
            id="itemName"
            value={form.itemName}
            onChange={(event) => updateField('itemName', event.target.value)}
            className={fieldClass}
            placeholder="Tea, samosa, lunch"
            maxLength={80}
            aria-invalid={Boolean(errors.itemName)}
            aria-describedby={errors.itemName ? 'itemName-error' : undefined}
            required
          />
        </FormField>

        <div className="grid grid-cols-2 gap-3">
          <FormField id="quantity" label="Quantity" error={errors.quantity}>
            <input
              id="quantity"
              inputMode="decimal"
              value={form.quantity}
              onChange={(event) => updateField('quantity', sanitizeDecimal(event.target.value))}
              className={fieldClass}
              placeholder="0"
              aria-invalid={Boolean(errors.quantity)}
              aria-describedby={errors.quantity ? 'quantity-error' : undefined}
              required
            />
          </FormField>
          <FormField id="unitPrice" label="Price per unit" error={errors.unitPrice}>
            <input
              id="unitPrice"
              inputMode="decimal"
              value={form.unitPrice}
              onChange={(event) => updateField('unitPrice', sanitizeDecimal(event.target.value))}
              className={fieldClass}
              placeholder="0.00"
              aria-invalid={Boolean(errors.unitPrice)}
              aria-describedby={errors.unitPrice ? 'unitPrice-error' : undefined}
              required
            />
          </FormField>
        </div>

        <div className="rounded-2xl bg-navy px-4 py-4 text-white">
          <p className="text-sm text-white/70">Total amount</p>
          <p className="mt-1 text-3xl font-semibold tracking-tight">{formatMoney(total, settings.currency)}</p>
          <p className="mt-1 text-sm text-white/70">
            {formatQuantity(form.quantity || 0)} × {formatMoney(form.unitPrice || 0, settings.currency)}
          </p>
        </div>

        <FormField id="vendor" label="Vendor / shop" hint="Optional">
          <input
            id="vendor"
            value={form.vendor}
            onChange={(event) => updateField('vendor', event.target.value)}
            className={fieldClass}
            placeholder="Local shop"
            maxLength={80}
            autoComplete="off"
          />
        </FormField>

        <FormField id="remarks" label="Remarks" hint="Optional">
          <textarea
            id="remarks"
            value={form.remarks}
            onChange={(event) => updateField('remarks', event.target.value)}
            className={`${fieldClass} h-auto min-h-24 py-3`}
            maxLength={240}
          />
        </FormField>

        <fieldset>
          <legend className="mb-1.5 text-sm font-medium text-navy">Payment method</legend>
          <div className="grid grid-cols-3 gap-2">
            {PAYMENT_METHODS.map((method) => (
              <button
                key={method}
                type="button"
                onClick={() => updateField('paymentMethod', method)}
                className={`h-11 rounded-xl border text-sm font-semibold ${form.paymentMethod === method ? 'border-primary bg-tint text-primary' : 'border-line bg-white text-navy'}`}
                aria-pressed={form.paymentMethod === method}
              >
                {method}
              </button>
            ))}
          </div>
        </fieldset>

        <button
          type="submit"
          disabled={saving}
          className="h-12 w-full rounded-xl bg-primary text-sm font-semibold text-white disabled:opacity-60"
        >
          {saving ? 'Saving…' : editId ? 'Update entry' : 'Save entry'}
        </button>
      </form>
    </div>
  );
}
