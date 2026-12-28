import { NavLink } from 'react-router-dom';
import { CalendarDays, FileText, Home, Package, Settings } from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Trang chủ', icon: Home, end: true },
  { to: '/appointments', label: 'Lịch hẹn', icon: CalendarDays },
  { to: '/invoices', label: 'Hóa đơn', icon: FileText },
  { to: '/materials', label: 'Kho hàng', icon: Package },
  { to: '/settings', label: 'Cài đặt', icon: Settings },
];

export default function BottomNav() {
  return (
    <nav
      aria-label="Điều hướng chính"
      className="safe-bottom fixed inset-x-0 bottom-0 z-40 w-full border-t border-slate-200/80 bg-white/95 px-2 pt-1.5 backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto grid max-w-xl grid-cols-5 gap-1 pb-1.5">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 transition-colors ${
                isActive
                  ? 'font-semibold text-[#0D9488]'
                  : 'text-slate-400 hover:text-slate-600'
              }`
            }
          >
            <Icon className="h-5 w-5 shrink-0" strokeWidth={2} />
            <span className="truncate text-[10px] leading-tight sm:text-[11px]">{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
