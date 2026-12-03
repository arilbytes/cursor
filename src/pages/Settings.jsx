import { useRef, useState } from 'react';
import { ConfirmationDialog } from '../components/ConfirmationDialog.jsx';
import { PageHeader } from '../components/PageHeader.jsx';
import { fieldClass } from '../components/FormField.jsx';
import { useToast } from '../components/Toast.jsx';
import { useTransactions } from '../hooks/useTransactions.js';
import { CURRENCIES } from '../utils/currency.js';
import { saveTextFile } from '../utils/download.js';
import { buildBackup, monthlyReportToCsv, parseBackup, transactionsToCsv } from '../utils/export.js';
import { collectMonths, sortTransactions } from '../utils/calculations.js';
import { currentMonthKey, formatMonth, todayISO } from '../utils/date.js';

export function Settings() {
  const notify = useToast();
  const fileRef = useRef(null);
  const { transactions, settings, saveSettings, restoreBackup, clearAll } = useTransactions();
  const [organisationName, setOrganisationName] = useState(settings.organisationName);
  const [currency, setCurrency] = useState(settings.currency);
  const [saving, setSaving] = useState(false);
  const [reportMonth, setReportMonth] = useState(currentMonthKey());
  const [pendingBackup, setPendingBackup] = useState(null);
  const [restoreOpen, setRestoreOpen] = useState(false);
  const [clearOpen, setClearOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const months = collectMonths(transactions);

  async function onSavePreferences(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await saveSettings({ organisationName, currency });
      notify({ type: 'success', message: 'Preferences saved.' });
    } catch (error) {
      notify({ type: 'error', message: error?.message || 'Preferences could not be saved.' });
    } finally {
      setSaving(false);
    }
  }

  async function exportCsv() {
    try {
      const rows = sortTransactions(transactions, 'oldest');
      await saveTextFile(`office-expenses-${todayISO()}.csv`, transactionsToCsv(rows), 'text/csv');
      notify({ type: 'success', message: `Exported ${rows.length} entries to CSV.` });
    } catch (error) {
      notify({ type: 'error', message: error?.message || 'CSV export failed.' });
    }
  }

  async function exportMonth() {
    try {
      const rows = sortTransactions(transactions, 'oldest');
      await saveTextFile(
        `office-expenses-${reportMonth}.csv`,
        monthlyReportToCsv(rows, reportMonth, settings.currency),
        'text/csv',
      );
      notify({ type: 'success', message: `Exported ${formatMonth(reportMonth)}.` });
    } catch (error) {
      notify({ type: 'error', message: error?.message || 'Monthly export failed.' });
    }
  }

  async function exportJson() {
    try {
      const backup = buildBackup(transactions, { organisationName: settings.organisationName, currency: settings.currency });
      await saveTextFile(
        `office-expense-backup-${todayISO()}.json`,
        JSON.stringify(backup, null, 2),
        'application/json',
      );
      notify({ type: 'success', message: 'JSON backup saved.' });
    } catch (error) {
      notify({ type: 'error', message: error?.message || 'Backup failed.' });
    }
  }

  async function onFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const payload = parseBackup(text);
      setPendingBackup(payload);
      setRestoreOpen(true);
    } catch (error) {
      notify({ type: 'error', message: error?.message || 'That backup could not be read.' });
    }
  }

  async function confirmRestore() {
    if (!pendingBackup) return;
    setBusy(true);
    try {
      await restoreBackup(pendingBackup);
      if (pendingBackup.settings) {
        setOrganisationName(pendingBackup.settings.organisationName);
        setCurrency(pendingBackup.settings.currency);
      }
      setRestoreOpen(false);
      setPendingBackup(null);
      notify({ type: 'success', message: `Restored ${pendingBackup.transactions.length} entries.` });
    } catch (error) {
      notify({ type: 'error', message: error?.message || 'Restore failed. Existing records were kept.' });
    } finally {
      setBusy(false);
    }
  }

  async function confirmClear() {
    setBusy(true);
    try {
      await clearAll();
      setClearOpen(false);
      notify({ type: 'success', message: 'All entries were deleted.' });
    } catch (error) {
      notify({ type: 'error', message: error?.message || 'Records could not be cleared.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4 lg:max-w-2xl">
      <PageHeader title="Settings" subtitle="Preferences stay on this device with your records." />

      <form onSubmit={onSavePreferences} className="space-y-4 rounded-2xl border border-line bg-white p-4 shadow-card">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">Organisation</h2>
        <label className="block text-sm font-medium text-navy">
          Organisation name
          <input
            value={organisationName}
            onChange={(event) => setOrganisationName(event.target.value)}
            maxLength={80}
            className={`${fieldClass} mt-1.5`}
          />
        </label>
        <label className="block text-sm font-medium text-navy">
          Currency
          <select
            value={currency}
            onChange={(event) => setCurrency(event.target.value)}
            className={`${fieldClass} mt-1.5`}
          >
            {CURRENCIES.map((item) => (
              <option key={item.code} value={item.code}>{item.label}</option>
            ))}
          </select>
        </label>
        <button type="submit" disabled={saving} className="h-12 w-full rounded-xl bg-primary text-sm font-semibold text-white disabled:opacity-60">
          {saving ? 'Saving…' : 'Save preferences'}
        </button>
      </form>

      <section className="space-y-3 rounded-2xl border border-line bg-white p-4 shadow-card">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">Export</h2>
        <button type="button" onClick={exportCsv} className="h-12 w-full rounded-xl border border-line text-sm font-semibold text-navy">
          Export all records to CSV
        </button>
        <label className="block text-sm font-medium text-navy">
          Monthly report
          <select value={reportMonth} onChange={(event) => setReportMonth(event.target.value)} className={`${fieldClass} mt-1.5`}>
            {months.map((month) => (
              <option key={month} value={month}>{formatMonth(month)}</option>
            ))}
          </select>
        </label>
        <button type="button" onClick={exportMonth} className="h-12 w-full rounded-xl border border-line text-sm font-semibold text-navy">
          Export monthly report
        </button>
        <button type="button" onClick={exportJson} className="h-12 w-full rounded-xl border border-line text-sm font-semibold text-navy">
          Backup all data as JSON
        </button>
      </section>

      <section className="space-y-3 rounded-2xl border border-line bg-white p-4 shadow-card">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">Restore</h2>
        <p className="text-sm leading-6 text-muted">
          A JSON backup replaces the current register and keeps each record’s original date, amount and id.
        </p>
        <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={onFile} />
        <button type="button" onClick={() => fileRef.current?.click()} className="h-12 w-full rounded-xl bg-navy text-sm font-semibold text-white">
          Restore from JSON backup
        </button>
      </section>

      <section className="space-y-3 rounded-2xl border border-red-200 bg-white p-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-red-700">Clear records</h2>
        <p className="text-sm leading-6 text-muted">
          This deletes every expense on this device. Organisation name and currency are kept. Export a backup first if you may need the records.
        </p>
        <button type="button" onClick={() => setClearOpen(true)} className="h-12 w-full rounded-xl bg-red-700 text-sm font-semibold text-white">
          Clear all records
        </button>
      </section>

      <p className="px-1 text-center text-xs text-muted">Office Expense Register · Offline · v1.0.0</p>

      <ConfirmationDialog
        open={restoreOpen}
        title="Restore this backup?"
        message={pendingBackup
          ? `This will replace ${transactions.length} current entries with ${pendingBackup.transactions.length} records${pendingBackup.exportedAt ? `, exported ${pendingBackup.exportedAt}` : ''}. Original dates are kept.`
          : ''}
        confirmLabel="Restore"
        busy={busy}
        onClose={() => { if (!busy) { setRestoreOpen(false); setPendingBackup(null); } }}
        onConfirm={confirmRestore}
      />
      <ConfirmationDialog
        open={clearOpen}
        title="Delete every entry?"
        message="This permanently removes all tea and food records stored on this device."
        confirmLabel="Delete all"
        tone="danger"
        requireText="DELETE"
        busy={busy}
        onClose={() => { if (!busy) setClearOpen(false); }}
        onConfirm={confirmClear}
      />
    </div>
  );
}
