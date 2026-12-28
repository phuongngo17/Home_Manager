import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  BookOpen,
  CalendarDays,
  ChevronRight,
  Clock,
  FileText,
  HeartHandshake,
  Package,
  QrCode,
  Settings,
  Sparkles,
  Users,
  Wallet,
  Wrench,
  X,
} from 'lucide-react';
import { getStoredUser } from '../api/axiosClient';
import { notificationApi } from '../api/notificationApi';
import { appointmentApi } from '../api/appointmentApi';
import { formatTime, getTodayIsoDate } from '../utils/formatDate';
import StatusBadge from '../components/StatusBadge';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import NotificationModal from '../components/NotificationModal';

const UTILITY_GRID = [
  { label: 'Lịch & Ca hẹn', desc: 'Điều phối & chống trùng giờ', to: '/appointments', icon: CalendarDays, bg: 'bg-sky-50 text-sky-600' },
  { label: 'Lập phiếu sửa', desc: 'Tự trừ kho & sinh mã QR BH', to: '/repair-orders/new', icon: Wrench, bg: 'bg-teal-50 text-teal-600' },
  { label: 'Xuất hóa đơn', desc: 'Bảng kê & theo dõi công nợ', to: '/invoices', icon: FileText, bg: 'bg-indigo-50 text-indigo-600' },
  { label: 'Kho vật tư', desc: 'Tồn kho lẻ & giá vốn BQ', to: '/materials', icon: Package, bg: 'bg-amber-50 text-amber-600' },
  { label: 'Khách hàng', desc: 'Hồ sơ & danh sách thiết bị', to: '/customers', icon: Users, bg: 'bg-emerald-50 text-emerald-600' },
  { label: 'Chăm sóc KH', desc: 'Nhắc vệ sinh & soạn Zalo', to: '/reminders', icon: HeartHandshake, bg: 'bg-pink-50 text-pink-600' },
  { label: 'Tài chính', desc: 'Doanh thu, chi phí & lãi ròng', to: '/reports', icon: Wallet, bg: 'bg-violet-50 text-violet-600' },
  { label: 'Tra mã lỗi', desc: 'Daikin, Panasonic, LG, Casper', to: '/error-codes', icon: BookOpen, bg: 'bg-orange-50 text-orange-600' },
];

export default function HomeHubPage() {
  const navigate = useNavigate();
  const user = getStoredUser();

  const [notifications, setNotifications] = useState(null);
  const [notifLoading, setNotifLoading] = useState(true);
  const [notifError, setNotifError] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);

  const [appointments, setAppointments] = useState([]);
  const [apptLoading, setApptLoading] = useState(true);
  const [apptError, setApptError] = useState('');

  const [qrOpen, setQrOpen] = useState(false);
  const [qrInput, setQrInput] = useState('');

  const loadNotifications = useCallback(async () => {
    setNotifLoading(true);
    setNotifError('');
    try {
      const res = await notificationApi.getToday();
      setNotifications(res);
    } catch (err) {
      setNotifError(err?.message || 'Không tải được thông báo hôm nay.');
    } finally {
      setNotifLoading(false);
    }
  }, []);

  const loadTodayAppointments = useCallback(async () => {
    setApptLoading(true);
    setApptError('');
    try {
      const res = await appointmentApi.list({ date: getTodayIsoDate() });
      setAppointments(Array.isArray(res) ? res : []);
    } catch (err) {
      setApptError(err?.message || 'Không tải được lịch hẹn hôm nay.');
    } finally {
      setApptLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
    loadTodayAppointments();
  }, [loadNotifications, loadTodayAppointments]);

  const handleOpenWarranty = (e) => {
    e.preventDefault();
    const code = qrInput.trim();
    if (!code) return;
    setQrOpen(false);
    setQrInput('');
    navigate(`/warranty/${encodeURIComponent(code)}`);
  };

  const badgeCount = notifications?.totalCount || 0;

  return (
    <div className="pb-6">
      {/* MoMo-style Deep Navy Header (Full-bleed trên Mobile, Hero Card bo tròn trên Desktop) */}
      <header className="safe-top relative rounded-b-[28px] bg-gradient-to-br from-[#1E3A5F] to-[#0F2942] text-white shadow-md lg:rounded-3xl">
        <div className="px-4 pb-6 pt-5 sm:px-6 lg:px-8 lg:py-7">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-medium text-teal-300 lg:text-xs">
                HVAC Home Manager
              </p>
              <h1 className="text-base font-bold leading-snug lg:text-2xl">
                Xin chào, Gia đình mình!
              </h1>
              {user?.fullName && (
                <p className="text-[11px] text-slate-300 lg:text-xs">{user.fullName}</p>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setNotifOpen(true)}
                aria-label="Mở thông báo hôm nay"
                className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-white/12 text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                <Bell className="h-5 w-5" />
                {badgeCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white ring-2 ring-[#0F2942]">
                    {badgeCount > 99 ? '99+' : badgeCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => navigate('/settings')}
                aria-label="Cài đặt hệ thống"
                className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/12 text-white backdrop-blur-sm transition hover:bg-white/20 lg:hidden"
              >
                <Settings className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Quick Action Bar (4 buttons) */}
          <div className="mt-5 grid grid-cols-4 gap-2 sm:gap-3 lg:mt-6 lg:gap-4">
            <button
              type="button"
              onClick={() => setQrOpen(true)}
              className="flex min-h-[44px] flex-col items-center gap-1.5 rounded-2xl bg-white/10 px-1.5 py-2.5 text-center backdrop-blur-sm transition hover:bg-white/15 active:scale-95 lg:flex-row lg:justify-center lg:gap-3 lg:px-4 lg:py-3.5"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-400/20 text-teal-200">
                <QrCode className="h-5 w-5" />
              </div>
              <span className="text-[10px] font-medium leading-tight sm:text-[11px] lg:text-sm lg:font-semibold">
                Quét QR máy
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/repair-orders/new')}
              className="flex min-h-[44px] flex-col items-center gap-1.5 rounded-2xl bg-white/10 px-1.5 py-2.5 text-center backdrop-blur-sm transition hover:bg-white/15 active:scale-95 lg:flex-row lg:justify-center lg:gap-3 lg:px-4 lg:py-3.5"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-400/20 text-sky-200">
                <Wrench className="h-5 w-5" />
              </div>
              <span className="text-[10px] font-medium leading-tight sm:text-[11px] lg:text-sm lg:font-semibold">
                Lập phiếu sửa
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/invoices')}
              className="flex min-h-[44px] flex-col items-center gap-1.5 rounded-2xl bg-white/10 px-1.5 py-2.5 text-center backdrop-blur-sm transition hover:bg-white/15 active:scale-95 lg:flex-row lg:justify-center lg:gap-3 lg:px-4 lg:py-3.5"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-400/20 text-indigo-200">
                <FileText className="h-5 w-5" />
              </div>
              <span className="text-[10px] font-medium leading-tight sm:text-[11px] lg:text-sm lg:font-semibold">
                Xuất hóa đơn
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/appointments')}
              className="flex min-h-[44px] flex-col items-center gap-1.5 rounded-2xl bg-white/10 px-1.5 py-2.5 text-center backdrop-blur-sm transition hover:bg-white/15 active:scale-95 lg:flex-row lg:justify-center lg:gap-3 lg:px-4 lg:py-3.5"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-400/20 text-amber-200">
                <CalendarDays className="h-5 w-5" />
              </div>
              <span className="text-[10px] font-medium leading-tight sm:text-[11px] lg:text-sm lg:font-semibold">
                Đặt lịch hẹn
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="space-y-5 px-4 pt-4 sm:px-6 lg:px-0 lg:pt-6">
        {/* Today Summary Bar */}
        <section
          aria-label="Tóm tắt hôm nay"
          className="grid grid-cols-3 gap-2 sm:gap-3 lg:gap-4"
        >
          <button
            type="button"
            onClick={() => navigate('/appointments')}
            className="rounded-2xl bg-white p-3.5 text-left shadow-[0_4px_20px_rgba(15,41,66,0.05)] transition hover:shadow-md lg:p-5"
          >
            <p className="text-[11px] font-medium text-slate-500 lg:text-xs">Ca hẹn hôm nay</p>
            <p className="mt-1 text-lg font-bold text-[#1E3A5F] lg:text-2xl">
              {apptLoading ? '—' : appointments.length}
            </p>
          </button>

          <button
            type="button"
            onClick={() => navigate('/materials')}
            className="rounded-2xl bg-white p-3.5 text-left shadow-[0_4px_20px_rgba(15,41,66,0.05)] transition hover:shadow-md lg:p-5"
          >
            <p className="text-[11px] font-medium text-slate-500 lg:text-xs">Vật tư sắp hết</p>
            <p className="mt-1 text-lg font-bold text-rose-600 lg:text-2xl">
              {notifLoading ? '—' : notifications?.lowStockMaterialsCount ?? 0}
            </p>
          </button>

          <button
            type="button"
            onClick={() => navigate('/invoices')}
            className="rounded-2xl bg-white p-3.5 text-left shadow-[0_4px_20px_rgba(15,41,66,0.05)] transition hover:shadow-md lg:p-5"
          >
            <p className="text-[11px] font-medium text-slate-500 lg:text-xs">Công nợ đến hạn</p>
            <p className="mt-1 text-lg font-bold text-amber-600 lg:text-2xl">
              {notifLoading ? '—' : notifications?.dueInvoicesCount ?? 0}
            </p>
          </button>
        </section>

        {/* 2x4 Utility Grid (Compact trên Mobile, Card có mô tả trên Desktop) */}
        <section
          aria-label="Tiện ích quản lý"
          className="rounded-3xl bg-white p-4 shadow-[0_4px_20px_rgba(15,41,66,0.05)] lg:p-6"
        >
          <h2 className="mb-3.5 text-sm font-bold text-slate-900 lg:text-base">
            Tiện ích quản lý
          </h2>
          <div className="grid grid-cols-4 gap-x-2 gap-y-4 sm:gap-x-3 lg:gap-4">
            {UTILITY_GRID.map(({ label, desc, to, icon: Icon, bg }) => (
              <button
                key={to}
                type="button"
                onClick={() => navigate(to)}
                className="flex min-h-[44px] flex-col items-center gap-1.5 rounded-2xl text-center transition active:scale-95 lg:flex-row lg:items-center lg:gap-3.5 lg:border lg:border-slate-100 lg:bg-slate-50/60 lg:p-3.5 lg:text-left lg:hover:border-[#0D9488]/30 lg:hover:bg-teal-50/40"
              >
                <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${bg}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <span className="block text-[10px] font-semibold leading-tight text-slate-700 sm:text-[11px] lg:text-sm lg:text-slate-900">
                    {label}
                  </span>
                  <span className="mt-0.5 hidden truncate text-xs text-slate-500 lg:block">
                    {desc}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Lịch hẹn hôm nay + Trợ lý AI: Xếp dọc trên Mobile, Chia 2 cột (2:1) trên Desktop */}
        <div className="flex flex-col gap-5 lg:grid lg:grid-cols-3 lg:items-start lg:gap-6">
          {/* Cột trái (2/3 trên Desktop): Lịch hẹn hôm nay */}
          <section aria-label="Lịch hẹn hôm nay" className="order-2 lg:order-1 lg:col-span-2">
            <div className="mb-2.5 flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 lg:text-base">Lịch hẹn hôm nay</h2>
              <button
                type="button"
                onClick={() => navigate('/appointments')}
                className="text-xs font-semibold text-[#0D9488] hover:text-[#0F766E] lg:text-sm"
              >
                Xem tất cả
              </button>
            </div>

            {apptLoading && <LoadingState message="Đang tải lịch hẹn hôm nay..." />}

            {!apptLoading && apptError && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-center">
                <p className="text-xs font-medium text-rose-700">{apptError}</p>
                <button
                  type="button"
                  onClick={loadTodayAppointments}
                  className="mt-2 rounded-xl bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white"
                >
                  Tải lại
                </button>
              </div>
            )}

            {!apptLoading && !apptError && appointments.length === 0 && (
              <EmptyState
                icon={CalendarDays}
                title="Hôm nay chưa có lịch hẹn nào"
                description="Bấm Đặt lịch hẹn để lên lịch khảo sát hoặc bảo trì cho khách."
                action={
                  <button
                    type="button"
                    onClick={() => navigate('/appointments')}
                    className="min-h-[44px] rounded-xl bg-[#0D9488] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F766E]"
                  >
                    + Đặt lịch hẹn mới
                  </button>
                }
              />
            )}

            {!apptLoading && !apptError && appointments.length > 0 && (
              <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                {appointments.map((appt) => (
                  <div
                    key={appt.id}
                    onClick={() => navigate('/appointments')}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && navigate('/appointments')}
                    className="rounded-2xl bg-white p-4 shadow-[0_4px_20px_rgba(15,41,66,0.05)] transition hover:shadow-md active:scale-[0.99]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900">
                          {appt.customerName || `Khách hàng #${appt.customerId}`}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                          <Clock className="h-3.5 w-3.5 text-[#0D9488]" />
                          {formatTime(appt.scheduledAt)}
                          {appt.customerPhone ? ` · ${appt.customerPhone}` : ''}
                        </p>
                      </div>
                      <StatusBadge status={appt.status} />
                    </div>
                    {appt.quoteNote && (
                      <p className="mt-2 line-clamp-2 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600">
                        {appt.quoteNote}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Cột phải (1/3 trên Desktop): Banner Trợ lý AI & Nhắc nhở nhanh */}
          <aside className="order-1 space-y-4 lg:order-2 lg:col-span-1">
            <button
              type="button"
              onClick={() => navigate('/reminders')}
              className="flex w-full items-center justify-between rounded-2xl bg-gradient-to-r from-[#0D9488] to-[#0F766E] px-4 py-3.5 text-left text-white shadow-md shadow-teal-700/15 transition hover:brightness-105 active:scale-[0.99] lg:p-5"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
                  <Sparkles className="h-5 w-5 text-teal-100" />
                </div>
                <div>
                  <p className="text-sm font-bold">Trợ lý AI An Toàn (OCR &amp; Zalo)</p>
                  <p className="text-[11px] text-teal-100">
                    Đọc tem máy &amp; soạn tin nhắn CSKH, có chế độ dự phòng
                  </p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 shrink-0 text-teal-100" />
            </button>

            {/* Khối nhắc nhở nhanh chỉ hiển thị thêm trên Desktop */}
            <div className="hidden rounded-2xl bg-white p-5 shadow-[0_4px_20px_rgba(15,41,66,0.05)] lg:block">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">Nhắc việc hôm nay</h3>
                <button
                  type="button"
                  onClick={() => setNotifOpen(true)}
                  className="text-xs font-semibold text-[#0D9488] hover:text-[#0F766E]"
                >
                  Chi tiết ({badgeCount})
                </button>
              </div>
              {notifications?.items?.length > 0 ? (
                <div className="mt-3 space-y-2.5">
                  {notifications.items.slice(0, 4).map((item, idx) => (
                    <button
                      key={`${item.type}-${item.referenceId || idx}`}
                      type="button"
                      onClick={() => setNotifOpen(true)}
                      className="w-full rounded-xl bg-slate-50 p-3 text-left transition hover:bg-slate-100"
                    >
                      <p className="text-xs font-semibold text-slate-900">{item.title}</p>
                      <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-500">
                        {item.message}
                      </p>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-xs text-slate-500">
                  Hôm nay chưa có cảnh báo tồn kho, công nợ hay lịch sắp tới.
                </p>
              )}
            </div>
          </aside>
        </div>
      </main>

      {/* Notification Modal */}
      <NotificationModal
        isOpen={notifOpen}
        onClose={() => setNotifOpen(false)}
        data={notifications}
        loading={notifLoading}
        error={notifError}
        onRefresh={loadNotifications}
      />

      {/* Quick QR Lookup Modal */}
      {qrOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-[2px] lg:items-center lg:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Tra cứu nhanh bằng mã QR"
          onClick={() => setQrOpen(false)}
        >
          <div
            className="safe-bottom w-full max-w-md rounded-t-3xl bg-white p-5 pb-7 shadow-2xl lg:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Tra cứu mã QR bảo hành</h3>
              <button
                type="button"
                onClick={() => setQrOpen(false)}
                aria-label="Đóng"
                className="flex h-11 w-11 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleOpenWarranty} className="mt-3 space-y-3">
              <input
                type="text"
                value={qrInput}
                onChange={(e) => setQrInput(e.target.value)}
                placeholder="Nhập mã UUID phiếu bảo hành..."
                className="min-h-[48px] w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-base text-slate-900 outline-none focus:border-[#0D9488] focus:bg-white sm:text-sm"
              />
              <button
                type="submit"
                disabled={!qrInput.trim()}
                className="min-h-[48px] w-full rounded-2xl bg-[#0D9488] text-sm font-bold text-white disabled:opacity-50"
              >
                Tra cứu ngay
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
