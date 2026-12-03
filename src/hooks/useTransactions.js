import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  addTransaction as persistAdd,
  clearDatabase,
  DEFAULT_SETTINGS,
  deleteTransaction as persistDelete,
  getAllTransactions,
  getTransactionById,
  importDatabase,
  initializeDatabase,
  isUsingIndexedDB,
  saveSettings as persistSettings,
  updateTransaction as persistUpdate,
} from '../database/db.js';
import { buildTransaction } from '../utils/transaction.js';

const TransactionContext = createContext(null);

export function TransactionProvider({ children }) {
  const [transactions, setTransactions] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);
  const [fatalError, setFatalError] = useState('');
  const [indexedDB, setIndexedDB] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const initialSettings = await initializeDatabase();
        const rows = await getAllTransactions();
        if (!active) return;
        setSettings(initialSettings);
        setTransactions(rows);
        setIndexedDB(isUsingIndexedDB());
      } catch (error) {
        if (!active) return;
        setFatalError(error?.message || 'The local database could not be opened.');
      } finally {
        if (active) setReady(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const addTransaction = useCallback(async (input) => {
    const transaction = buildTransaction(input);
    await persistAdd(transaction);
    setTransactions((current) => [...current, transaction]);
    return transaction;
  }, []);

  const updateTransaction = useCallback(async (id, input) => {
    const existing = await getTransactionById(id);
    if (!existing) throw new Error('That entry could not be found.');
    const transaction = buildTransaction(input, existing);
    const saved = await persistUpdate(transaction);
    setTransactions((current) => current.map((item) => (item.id === id ? saved : item)));
    return saved;
  }, []);

  const deleteTransaction = useCallback(async (id) => {
    await persistDelete(id);
    setTransactions((current) => current.filter((item) => item.id !== id));
  }, []);

  const saveSettings = useCallback(async (next) => {
    const saved = await persistSettings(next);
    setSettings(saved);
    return saved;
  }, []);

  const restoreBackup = useCallback(async (payload) => {
    await importDatabase(payload);
    const rows = await getAllTransactions();
    setTransactions(rows);
    if (payload.settings) setSettings(payload.settings);
  }, []);

  const clearAll = useCallback(async () => {
    await clearDatabase();
    setTransactions([]);
  }, []);

  const value = useMemo(() => ({
    transactions,
    settings,
    ready,
    fatalError,
    indexedDB,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    saveSettings,
    restoreBackup,
    clearAll,
  }), [
    transactions,
    settings,
    ready,
    fatalError,
    indexedDB,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    saveSettings,
    restoreBackup,
    clearAll,
  ]);

  return createElement(TransactionContext.Provider, { value }, children);
}

export function useTransactions() {
  const context = useContext(TransactionContext);
  if (!context) {
    throw new Error('useTransactions must be used within TransactionProvider');
  }
  return context;
}
