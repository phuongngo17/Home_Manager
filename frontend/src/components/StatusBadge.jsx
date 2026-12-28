const STATUS_MAP = {
  PENDING_SURVEY: { label: 'Chờ khảo sát', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  PENDING_QUOTE: { label: 'Chờ báo giá', cls: 'bg-orange-50 text-orange-700 border-orange-200' },
  WAITING_PARTS: { label: 'Chờ vật tư', cls: 'bg-purple-50 text-purple-700 border-purple-200' },
  IN_PROGRESS: { label: 'Đang làm', cls: 'bg-sky-50 text-sky-700 border-sky-200' },
  COMPLETED: { label: 'Hoàn thành', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  CANCELLED: { label: 'Đã hủy', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
  UNPAID: { label: 'Chưa thu', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
  PARTIAL: { label: 'Thu một phần', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  PAID: { label: 'Đã thu đủ', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  UNDER_WARRANTY: { label: 'Còn bảo hành', cls: 'bg-teal-50 text-teal-700 border-teal-200' },
  EXPIRED: { label: 'Hết bảo hành', cls: 'bg-slate-100 text-slate-600 border-slate-200' },
  LOW_STOCK: { label: 'Sắp hết kho', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
  AI: { label: 'AI hoạt động', cls: 'bg-teal-50 text-teal-700 border-teal-200' },
  FALLBACK: { label: 'Chế độ dự phòng', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
};

export default function StatusBadge({ status, labelOverride }) {
  const cfg = STATUS_MAP[status] || {
    label: status || 'Không rõ',
    cls: 'bg-slate-100 text-slate-700 border-slate-200',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold leading-tight ${cfg.cls}`}
    >
      {labelOverride || cfg.label}
    </span>
  );
}
