import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Bell, CalendarClock, CreditCard, PackageX, X } from 'lucide-react';
import LoadingState from './LoadingState';
import EmptyState from './EmptyState';
import { formatDateTime } from '../utils/formatDate';

const TYPE_CONFIG = {
  APPOINTMENT: {
    icon: CalendarClock,
    badgeBg: 'bg-sky-50 text-sky-600',
    route: '/appointments',
  },
  DEBT: {
    icon: CreditCard,
    badgeBg: 'bg-amber-50 text-amber-600',
    route: '/invoices',
  },
  LOW_STOCK: {
    icon: PackageX,
    badgeBg: 'bg-rose-50 text-rose-600',
    route: '/materials',
  },
};

export default function NotificationModal({
  isOpen,
  onClose,
  data,
  loading,
  error,
  onRefresh,
}) {
  const navigate = useNavigate();

  if (!isOpen) return null;

  const items = data?.items || [];

  const handleSelectItem = (item) => {
    const cfg = TYPE_CONFIG[item.type];
    onClose();
    if (cfg?.route) {
      navigate(cfg.route);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-[2px] lg:items-center lg:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Thông báo nhắc việc hôm nay"
      onClick={onClose}
    >
      <div
        className="safe-bottom w-full max-w-lg rounded-t-3xl bg-[#F4F7FB] pb-6 shadow-2xl lg:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between rounded-t-3xl bg-gradient-to-r from-[#1E3A5F] to-[#0F2942] px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
              <Bell className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">Thông báo hôm nay</h2>
              <p className="text-xs text-slate-200">
                {data?.totalCount || 0} nhắc nhở cần chú ý
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng thông báo"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto px-4 pt-4">
          {loading && <LoadingState message="Đang tải thông báo..." />}

          {!loading && error && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-center">
              <AlertTriangle className="mx-auto mb-2 h-6 w-6 text-rose-500" />
              <p className="text-sm font-medium text-rose-700">{error}</p>
              {onRefresh && (
                <button
                  type="button"
                  onClick={onRefresh}
                  className="mt-3 rounded-xl bg-rose-600 px-4 py-1.5 text-xs font-semibold text-white"
                >
                  Thử lại
                </button>
              )}
            </div>
          )}

          {!loading && !error && items.length === 0 && (
            <EmptyState
              icon={Bell}
              title="Hôm nay chưa có cảnh báo nào"
              description="Lịch hẹn, công nợ và tồn kho hiện đang ổn định."
            />
          )}

          {!loading && !error && items.length > 0 && (
            <div className="space-y-2.5">
              {items.map((item, idx) => {
                const cfg = TYPE_CONFIG[item.type] || TYPE_CONFIG.APPOINTMENT;
                const Icon = cfg.icon;
                return (
                  <button
                    key={`${item.type}-${item.referenceId || idx}`}
                    type="button"
                    onClick={() => handleSelectItem(item)}
                    className="flex w-full items-start gap-3 rounded-2xl bg-white p-3.5 text-left shadow-[0_4px_20px_rgba(15,41,66,0.05)] transition active:scale-[0.99]"
                  >
                    <div
                      className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${cfg.badgeBg}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-900">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                        {item.message}
                      </p>
                      {item.timestamp && (
                        <p className="mt-1 text-[11px] font-medium text-slate-400">
                          {formatDateTime(item.timestamp)}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
