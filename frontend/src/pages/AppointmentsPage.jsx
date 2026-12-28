import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CalendarDays,
  Clock,
  Phone,
  Plus,
  X,
} from 'lucide-react';
import { appointmentApi } from '../api/appointmentApi';
import { customerApi } from '../api/customerApi';
import { formatDateTime, getTodayIsoDate } from '../utils/formatDate';
import PageHeader from '../components/PageHeader';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import StatusBadge from '../components/StatusBadge';

const STATUS_OPTIONS = [
  { key: '', label: 'Tất cả' },
  { key: 'PENDING_SURVEY', label: 'Chờ khảo sát' },
  { key: 'PENDING_QUOTE', label: 'Chờ báo giá' },
  { key: 'WAITING_PARTS', label: 'Chờ vật tư' },
  { key: 'IN_PROGRESS', label: 'Đang làm' },
  { key: 'COMPLETED', label: 'Hoàn thành' },
  { key: 'CANCELLED', label: 'Đã hủy' },
];

const LIFECYCLE_STATUSES = STATUS_OPTIONS.filter((s) => s.key !== '');

export default function AppointmentsPage() {
  const [dateFilter, setDateFilter] = useState(getTodayIsoDate());
  const [statusFilter, setStatusFilter] = useState('');
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const [customers, setCustomers] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    customerId: '',
    scheduledAt: `${getTodayIsoDate()}T09:00`,
    quoteNote: '',
  });
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (dateFilter) params.date = dateFilter;
      if (statusFilter) params.status = statusFilter;
      const res = await appointmentApi.list(params);
      setAppointments(Array.isArray(res) ? res : []);
    } catch (err) {
      setError(err?.message || 'Không thể tải danh sách lịch hẹn.');
    } finally {
      setLoading(false);
    }
  }, [dateFilter, statusFilter]);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const openCreateModal = async () => {
    setFormError('');
    setModalOpen(true);
    if (customers.length === 0) {
      try {
        const res = await customerApi.list();
        setCustomers(Array.isArray(res) ? res : []);
      } catch {
        setCustomers([]);
      }
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.customerId || !form.scheduledAt) {
      setFormError('Vui lòng chọn khách hàng và thời gian hẹn.');
      return;
    }

    setSaving(true);
    try {
      await appointmentApi.create({
        customerId: Number(form.customerId),
        scheduledAt: form.scheduledAt.length === 16 ? `${form.scheduledAt}:00` : form.scheduledAt,
        quoteNote: form.quoteNote.trim() || null,
      });
      setModalOpen(false);
      setForm({
        customerId: '',
        scheduledAt: `${dateFilter || getTodayIsoDate()}T09:00`,
        quoteNote: '',
      });
      loadAppointments();
    } catch (err) {
      setFormError(
        err?.status === 409
          ? err.message || 'Khung giờ bị trùng (±60 phút) với một ca hẹn đang mở khác.'
          : err?.message || 'Không thể tạo lịch hẹn.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (apptId, newStatus) => {
    setUpdatingId(apptId);
    try {
      await appointmentApi.updateStatus(apptId, { status: newStatus });
      loadAppointments();
    } catch (err) {
      setError(err?.message || 'Không thể cập nhật trạng thái lịch hẹn.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div>
      <PageHeader
        title="Lịch hẹn & Điều phối"
        subtitle="Chống trùng khung giờ ±60 phút và theo dõi vòng đời ca làm"
        rightAction={
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-[#0D9488] px-3.5 text-xs font-bold text-white shadow-sm hover:bg-[#0F766E]"
          >
            <Plus className="h-4 w-4" />
            <span>Đặt lịch</span>
          </button>
        }
      />

      <main className="space-y-4 px-4 pt-4 sm:px-6 lg:px-0 lg:pt-6">
        {/* Filter Bar */}
        <div className="space-y-3 rounded-2xl bg-white p-4 shadow-[0_4px_20px_rgba(15,41,66,0.05)]">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2">
              <label htmlFor="appt-date" className="text-xs font-semibold text-slate-600">
                Ngày:
              </label>
              <input
                id="appt-date"
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="min-h-[44px] rounded-xl border border-slate-200 bg-[#F4F7FB] px-3 text-base text-slate-900 outline-none focus:border-[#0D9488] focus:bg-white sm:text-sm"
              />
            </div>
            {dateFilter && (
              <button
                type="button"
                onClick={() => setDateFilter('')}
                className="min-h-[44px] rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Xem mọi ngày
              </button>
            )}
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1">
            {STATUS_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setStatusFilter(opt.key)}
                className={`min-h-[40px] shrink-0 rounded-xl px-3 text-xs font-semibold transition ${
                  statusFilter === opt.key
                    ? 'bg-[#1E3A5F] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* List */}
        {loading && <LoadingState message="Đang tải lịch hẹn..." />}

        {!loading && error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-center">
            <p className="text-xs font-medium text-rose-700">{error}</p>
            <button
              type="button"
              onClick={loadAppointments}
              className="mt-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Thử lại
            </button>
          </div>
        )}

        {!loading && !error && appointments.length === 0 && (
          <EmptyState
            icon={CalendarDays}
            title="Không có lịch hẹn nào phù hợp"
            description="Thử chọn ngày khác hoặc bấm 'Đặt lịch' để tạo lịch hẹn mới."
            action={
              <button
                type="button"
                onClick={openCreateModal}
                className="min-h-[44px] rounded-xl bg-[#0D9488] px-4 text-xs font-semibold text-white"
              >
                + Đặt lịch hẹn mới
              </button>
            }
          />
        )}

        {!loading && !error && appointments.length > 0 && (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {appointments.map((appt) => (
              <div
                key={appt.id}
                className="rounded-2xl bg-white p-4 shadow-[0_4px_20px_rgba(15,41,66,0.05)]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {appt.customerName || `Khách hàng #${appt.customerId}`}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1 font-medium text-[#1E3A5F]">
                        <Clock className="h-3.5 w-3.5 text-[#0D9488]" />
                        {formatDateTime(appt.scheduledAt)}
                      </span>
                      {appt.customerPhone && (
                        <span className="inline-flex items-center gap-1">
                          <Phone className="h-3.5 w-3.5 text-slate-400" />
                          {appt.customerPhone}
                        </span>
                      )}
                    </div>
                  </div>
                  <StatusBadge status={appt.status} />
                </div>

                {appt.quoteNote && (
                  <p className="mt-2.5 rounded-xl bg-[#F4F7FB] px-3 py-2 text-xs text-slate-600">
                    {appt.quoteNote}
                  </p>
                )}

                {/* Quick Status Switcher */}
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <label
                    htmlFor={`status-${appt.id}`}
                    className="text-xs font-semibold text-slate-500"
                  >
                    Đổi trạng thái:
                  </label>
                  <select
                    id={`status-${appt.id}`}
                    disabled={updatingId === appt.id}
                    value={appt.status}
                    onChange={(e) => handleStatusChange(appt.id, e.target.value)}
                    className="min-h-[40px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-800 outline-none focus:border-[#0D9488]"
                  >
                    {LIFECYCLE_STATUSES.map((st) => (
                      <option key={st.key} value={st.key}>
                        {st.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Create Appointment Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-[2px] lg:items-center lg:p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="safe-bottom w-full max-w-md rounded-t-3xl bg-white p-5 pb-7 shadow-2xl lg:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Đặt lịch hẹn mới</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Đóng"
                className="flex h-11 w-11 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {formError && (
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-medium text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreate} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Khách hàng *
                </label>
                <select
                  required
                  value={form.customerId}
                  onChange={(e) => setForm({ ...form, customerId: e.target.value })}
                  className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3 text-base text-slate-900 outline-none focus:border-[#0D9488] focus:bg-white sm:text-sm"
                >
                  <option value="">-- Chọn khách hàng --</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.phone})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Ngày &amp; Giờ hẹn *
                </label>
                <input
                  type="datetime-local"
                  required
                  value={form.scheduledAt}
                  onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })}
                  className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3.5 text-base text-slate-900 outline-none focus:border-[#0D9488] focus:bg-white sm:text-sm"
                />
                <p className="mt-1 text-[11px] text-slate-400">
                  Hệ thống tự chặn nếu trùng trong khoảng ±60 phút với lịch đang mở.
                </p>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Ghi chú tình trạng / Báo giá sơ bộ
                </label>
                <textarea
                  rows={3}
                  value={form.quoteNote}
                  onChange={(e) => setForm({ ...form, quoteNote: e.target.value })}
                  placeholder="VD: Máy Daikin chảy nước, khách hẹn sáng..."
                  className="w-full rounded-xl border border-slate-200 bg-[#F4F7FB] p-3 text-base text-slate-900 outline-none focus:border-[#0D9488] focus:bg-white sm:text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="min-h-[48px] w-full rounded-xl bg-gradient-to-r from-[#0D9488] to-[#0F766E] text-sm font-semibold text-white shadow-md disabled:opacity-60"
              >
                {saving ? 'Đang đặt lịch...' : 'Xác nhận đặt lịch'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
