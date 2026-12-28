import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Plus,
  Receipt,
  Trash2,
  TrendingDown,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import { reportApi } from '../api/reportApi';
import { formatVnd } from '../utils/formatCurrency';
import { formatDate, getTodayIsoDate } from '../utils/formatDate';
import PageHeader from '../components/PageHeader';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import ConfirmModal from '../components/ConfirmModal';

function getFirstDayOfMonth() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}-01`;
}

export default function FinanceReportPage() {
  const [from, setFrom] = useState(getFirstDayOfMonth());
  const [to, setTo] = useState(getTodayIsoDate());
  const [report, setReport] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Add Expense Modal
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    amount: '',
    expenseDate: getTodayIsoDate(),
    note: '',
  });
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [repRes, expRes] = await Promise.all([
        reportApi.getFinance({ from, to }),
        reportApi.listExpenses({ from, to }),
      ]);
      setReport(repRes);
      setExpenses(Array.isArray(expRes) ? expRes : []);
    } catch (err) {
      setError(err?.message || 'Không thể tải báo cáo tài chính.');
    } finally {
      setLoading(false);
    }
  }, [from, to]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateExpense = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.title.trim() || !form.amount) {
      setFormError('Vui lòng nhập tên khoản chi và số tiền.');
      return;
    }
    setSaving(true);
    try {
      await reportApi.createExpense({
        title: form.title.trim(),
        amount: Number(form.amount),
        expenseDate: form.expenseDate || getTodayIsoDate(),
        note: form.note.trim() || null,
      });
      setAddOpen(false);
      setForm({ title: '', amount: '', expenseDate: getTodayIsoDate(), note: '' });
      loadData();
    } catch (err) {
      setFormError(err?.message || 'Không thể thêm chi phí vận hành.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteExpense = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await reportApi.deleteExpense(deleteTarget.id);
      setDeleteTarget(null);
      loadData();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Báo cáo Tài chính & Công nợ"
        subtitle="Doanh thu, giá vốn vật tư, chi phí vận hành & lãi ròng"
        rightAction={
          <button
            type="button"
            onClick={() => {
              setFormError('');
              setAddOpen(true);
            }}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-[#0D9488] px-3.5 text-xs font-bold text-white shadow-sm hover:bg-[#0F766E]"
          >
            <Plus className="h-4 w-4" />
            <span>Thêm chi phí</span>
          </button>
        }
      />

      <main className="space-y-5 px-4 pt-4 sm:px-6 lg:px-0 lg:pt-6">
        {/* Date Range Filter */}
        <div className="flex flex-wrap items-end gap-3 rounded-2xl bg-white p-4 shadow-[0_4px_20px_rgba(15,41,66,0.05)]">
          <div className="min-w-[140px] flex-1 sm:flex-initial">
            <label className="mb-1 block text-xs font-semibold text-slate-600">Từ ngày</label>
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3 text-base sm:text-sm"
            />
          </div>
          <div className="min-w-[140px] flex-1 sm:flex-initial">
            <label className="mb-1 block text-xs font-semibold text-slate-600">Đến ngày</label>
            <input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3 text-base sm:text-sm"
            />
          </div>
        </div>

        {loading && <LoadingState message="Đang tổng hợp số liệu tài chính..." />}

        {!loading && error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-center">
            <p className="text-xs font-medium text-rose-700">{error}</p>
            <button
              type="button"
              onClick={loadData}
              className="mt-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Thử lại
            </button>
          </div>
        )}

        {!loading && !error && report && (
          <>
            {/* 5 KPI Cards */}
            <section className="grid grid-cols-2 gap-3 lg:grid-cols-5">
              <div className="col-span-2 rounded-2xl bg-gradient-to-br from-[#0D9488] to-[#0F766E] p-4 text-white shadow-md lg:col-span-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-teal-100">Lãi ròng</span>
                  <TrendingUp className="h-4 w-4 text-teal-100" />
                </div>
                <p className="mt-2 text-xl font-bold">{formatVnd(report.netProfit)}</p>
              </div>

              <div className="rounded-2xl bg-white p-4 shadow-[0_4px_20px_rgba(15,41,66,0.05)]">
                <span className="text-xs font-medium text-slate-500">Tổng doanh thu</span>
                <p className="mt-2 text-lg font-bold text-[#1E3A5F]">
                  {formatVnd(report.totalRevenue)}
                </p>
                <p className="mt-1 text-[10px] text-slate-400">
                  Phiếu: {formatVnd(report.repairOrderRevenue)} · HĐ: {formatVnd(report.invoiceRevenue)}
                </p>
              </div>

              <div className="rounded-2xl bg-white p-4 shadow-[0_4px_20px_rgba(15,41,66,0.05)]">
                <span className="text-xs font-medium text-slate-500">Giá vốn vật tư</span>
                <p className="mt-2 text-lg font-bold text-slate-800">
                  {formatVnd(report.materialCostOfGoods)}
                </p>
              </div>

              <div className="rounded-2xl bg-white p-4 shadow-[0_4px_20px_rgba(15,41,66,0.05)]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500">Chi phí vận hành</span>
                  <TrendingDown className="h-4 w-4 text-amber-500" />
                </div>
                <p className="mt-2 text-lg font-bold text-amber-600">
                  {formatVnd(report.operatingExpenses)}
                </p>
              </div>

              <div className="rounded-2xl bg-white p-4 shadow-[0_4px_20px_rgba(15,41,66,0.05)]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500">Tổng công nợ</span>
                  <Wallet className="h-4 w-4 text-rose-500" />
                </div>
                <p className="mt-2 text-lg font-bold text-rose-600">
                  {formatVnd(report.totalDebt)}
                </p>
              </div>
            </section>

            {/* Operating Expenses List */}
            <section>
              <h2 className="mb-2.5 text-sm font-bold text-slate-900 lg:text-base">
                Chi phí vận hành trong kỳ ({expenses.length})
              </h2>

              {expenses.length === 0 ? (
                <EmptyState
                  icon={Receipt}
                  title="Chưa có chi phí vận hành nào trong kỳ này"
                  description="Ghi nhận chi phí xăng xe, vật tư lẻ ngoài, tạm ứng để tính đúng lãi ròng."
                />
              ) : (
                <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                  {expenses.map((exp) => (
                    <div
                      key={exp.id}
                      className="flex items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-[0_4px_20px_rgba(15,41,66,0.05)]"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900">{exp.title}</p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {formatDate(exp.expenseDate)}
                          {exp.note ? ` · ${exp.note}` : ''}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="text-sm font-bold text-amber-600">
                          -{formatVnd(exp.amount)}
                        </span>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(exp)}
                          aria-label="Xóa chi phí"
                          className="flex h-10 w-10 items-center justify-center rounded-xl text-rose-500 hover:bg-rose-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>

      {/* Add Operating Expense Modal */}
      {addOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-[2px] lg:items-center lg:p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setAddOpen(false)}
        >
          <div
            className="safe-bottom w-full max-w-md rounded-t-3xl bg-white p-5 pb-7 shadow-2xl lg:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Thêm chi phí vận hành</h3>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                aria-label="Đóng"
                className="flex h-11 w-11 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {formError && (
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreateExpense} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Khoản chi *
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="VD: Đổ xăng đi sửa, mua băng keo điện..."
                  className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3.5 text-base sm:text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Số tiền (VNĐ) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1000"
                    required
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                    className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3 text-base sm:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Ngày chi *</label>
                  <input
                    type="date"
                    required
                    value={form.expenseDate}
                    onChange={(e) => setForm({ ...form, expenseDate: e.target.value })}
                    className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3 text-base sm:text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Ghi chú</label>
                <input
                  type="text"
                  value={form.note}
                  onChange={(e) => setForm({ ...form, note: e.target.value })}
                  placeholder="Ghi chú thêm..."
                  className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3.5 text-base sm:text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="min-h-[48px] w-full rounded-xl bg-gradient-to-r from-[#0D9488] to-[#0F766E] text-sm font-semibold text-white shadow-md disabled:opacity-60"
              >
                {saving ? 'Đang lưu...' : 'Lưu chi phí'}
              </button>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Xóa khoản chi phí vận hành?"
        message={`Xóa khoản "${deleteTarget?.title || ''}" (${formatVnd(deleteTarget?.amount)}) khỏi báo cáo?`}
        confirmLabel="Xóa khoản chi"
        danger
        loading={deleting}
        onConfirm={handleDeleteExpense}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
