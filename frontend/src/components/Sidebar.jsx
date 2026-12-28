import { NavLink, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  CalendarDays,
  FileText,
  HeartHandshake,
  Home,
  LogOut,
  Package,
  Settings,
  Snowflake,
  Users,
  Wallet,
  Wrench,
} from 'lucide-react';
import { clearAuthSession, getStoredUser } from '../api/axiosClient';

const SIDEBAR_ITEMS = [
  { to: '/', label: 'Trang chủ', icon: Home, end: true },
  { to: '/appointments', label: 'Lịch hẹn', icon: CalendarDays },
  { to: '/repair-orders/new', label: 'Phiếu sửa', icon: Wrench },
  { to: '/invoices', label: 'Hóa đơn', icon: FileText },
  { to: '/materials', label: 'Kho vật tư', icon: Package },
  { to: '/customers', label: 'Khách hàng', icon: Users },
  { to: '/reminders', label: 'Chăm sóc KH', icon: HeartHandshake },
  { to: '/reports', label: 'Tài chính', icon: Wallet },
  { to: '/error-codes', label: 'Mã lỗi tĩnh', icon: BookOpen },
  { to: '/settings', label: 'Cài đặt', icon: Settings },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const user = getStoredUser();

  const handleLogout = () => {
    clearAuthSession();
    navigate('/login', { replace: true });
  };

  return (
    <aside
      aria-label="Thanh điều hướng chính"
      className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex lg:w-64 lg:flex-col bg-[#0F2942] text-white shadow-xl"
    >
      {/* Brand */}
      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
        <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10">
          <Snowflake className="h-6 w-6 text-teal-300" />
          <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#0F2942] bg-[#0D9488]">
            <Wrench className="h-2.5 w-2.5 text-white" />
          </span>
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold tracking-tight text-white">
            HVAC Home Manager
          </p>
          <p className="truncate text-[11px] text-teal-300">Hệ thống nội bộ • OWNER</p>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {SIDEBAR_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#0D9488] text-white shadow-sm shadow-teal-900/30'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <Icon className="h-4.5 w-4.5 shrink-0" />
            <span className="truncate">{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* User & Logout */}
      <div className="border-t border-white/10 p-3">
        {user && (
          <div className="mb-2.5 rounded-xl bg-white/5 px-3 py-2">
            <p className="truncate text-xs font-semibold text-white">
              {user.fullName || user.username}
            </p>
            <p className="truncate text-[11px] text-slate-400">@{user.username}</p>
          </div>
        )}
        <button
          type="button"
          onClick={handleLogout}
          className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 text-sm font-semibold text-slate-200 transition hover:bg-rose-500/20 hover:border-rose-400/30 hover:text-rose-200"
        >
          <LogOut className="h-4 w-4" />
          <span>Đăng xuất</span>
        </button>
      </div>
    </aside>
  );
}
