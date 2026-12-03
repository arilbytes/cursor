import { Outlet, useLocation } from 'react-router-dom';
import { BottomNavigation, Sidebar } from './BottomNavigation.jsx';
import { useTransactions } from '../hooks/useTransactions.js';

export function Layout() {
  const { ready, fatalError, indexedDB } = useTransactions();
  const location = useLocation();

  if (!ready) return <LoadingScreen />;
  if (fatalError) return <FatalScreen message={fatalError} />;

  return (
    <div className="min-h-dvh bg-background text-navy">
      <div className="mx-auto flex min-h-dvh w-full max-w-6xl lg:border-x lg:border-line">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          {!indexedDB && (
            <p className="bg-tint px-4 py-2 text-sm text-navy-secondary">
              IndexedDB is unavailable in this browser. Records will still stay on this device.
            </p>
          )}
          <main className="flex-1 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[calc(6.75rem+env(safe-area-inset-bottom))] lg:px-8 lg:pt-8 lg:pb-10">
            <div key={location.pathname} className="page-enter">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
      <BottomNavigation />
    </div>
  );
}

function LoadingScreen() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-background px-6 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-navy text-sm font-semibold text-white">
        OE
      </div>
      <p className="mt-4 text-base font-semibold text-navy">Office Expense Register</p>
      <p className="mt-1 text-sm text-muted">Opening your records…</p>
    </div>
  );
}

function FatalScreen({ message }) {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-6">
      <div className="max-w-sm rounded-2xl border border-line bg-white p-6 text-center shadow-card">
        <h1 className="text-lg font-semibold text-navy">Records could not be opened</h1>
        <p className="mt-2 text-sm leading-6 text-muted">{message}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-5 h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-white"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
