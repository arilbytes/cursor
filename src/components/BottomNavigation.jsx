import { ClipboardList, Home, PieChart, Plus, Settings } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/add', label: 'Add Entry', icon: Plus },
  { to: '/history', label: 'History', icon: ClipboardList },
  { to: '/reports', label: 'Reports', icon: PieChart },
];

function itemClass(isActive, desktop = false) {
  if (desktop) {
    return `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium ${isActive ? 'bg-white/15 text-white' : 'text-white/75 hover:bg-white/10'}`;
  }
  return `flex min-w-0 flex-1 flex-col items-center gap-1 py-1 text-[11px] font-medium ${isActive ? 'text-primary' : 'text-muted'}`;
}

export function Sidebar() {
  return (
    <aside className="hidden w-60 shrink-0 flex-col bg-navy px-4 py-6 text-white lg:flex">
      <div className="px-2">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/60">Register</p>
        <p className="mt-1 text-lg font-semibold leading-snug">Office Expense Register</p>
      </div>
      <nav className="mt-8 flex flex-1 flex-col gap-1" aria-label="Primary">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => itemClass(isActive, true)}>
              <Icon size={18} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>
      <NavLink to="/settings" className={({ isActive }) => itemClass(isActive, true)}>
        <Settings size={18} />
        Settings
      </NavLink>
    </aside>
  );
}

export function BottomNavigation() {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 backdrop-blur lg:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      aria-label="Primary"
    >
      <div className="mx-auto flex max-w-6xl">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => itemClass(isActive)}>
              {({ isActive }) => (
                <>
                  <span className={`flex h-8 w-14 items-center justify-center rounded-full ${isActive ? 'bg-tint' : ''}`}>
                    <Icon size={20} strokeWidth={isActive ? 2.4 : 2} />
                  </span>
                  {item.label}
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
