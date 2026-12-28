import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CreditCard,
  FileText,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { invoiceApi } from '../api/invoiceApi';
import { customerApi } from '../api/customerApi';
import { formatNumber, formatVnd } from '../utils/formatCurrency';
import { formatDate } from '../utils/formatDate';
import PageHeader from '../components/PageHeader';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import StatusBadge from '../components/StatusBadge';

const STATUS_TABS = [
  { key: '', label: 'Tất cả' },
  { key: 'UNPAID', label: 'Chưa thu' },
  { key: 'PARTIAL', label: 'Thu một phần' },
  { key: 'PAID', label: 'Đã thu đủ' },
];

export default function InvoicesPage() {
  const [statusFilter, setStatusFilter] = useState('');
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Create Modal
  const [customers, setCustomers] = useState([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [customerId, setCustomerId] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [paidAmount, setPaidAmount] = useState('0');
  const [note, setNote] = useState('');
  const [items, setItems] = useState([
    { description: '', qty: '1', unit: 'Máy', unitPrice: '150000' },
  ]);
  const [createError, setCreateError] = useState('');
  const [creating, setCreating] = useState(false);

  // Detail & Payment Modal
  const [detailInvoice, setDetailInvoice] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [payAmount, setPayAmount] = useState('');
  const [payError, setPayError] = useState('');
  const [paying, setPaying] = useState(false);

  const loadInvoices = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      const res = await invoiceApi.list(params);
      setInvoices(Array.isArray(res) ? res : []);
    } catch (err) {
      setError(err?.message || 'Không thể tải danh sách hóa đơn.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadInvoices();
  }, [loadInvoices]);

  const openCreateModal = async () => {
    setCreateError('');
    setCreateOpen(true);
    if (customers.length === 0) {
      try {
        const res = await customerApi.list();
        const sorted = (Array.isArray(res) ? res : []).sort((a, b) =>
          a.customerType === 'WHOLESALE' && b.customerType !== 'WHOLESALE' ? -1 : 1
        );
        setCustomers(sorted);
      } catch {
        setCustomers([]);
      }
    }
  };

  const addItem = () =>
    setItems((prev) => [...prev, { description: '', qty: '1', unit: 'Lần', unitPrice: '0' }]);

  const updateItem = (idx, field, val) =>
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, [field]: val } : it)));

  const removeItem = (idx) =>
    setItems((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev));

  const previewTotal = useMemo(
    () =>
      items.reduce(
        (sum, it) => sum + Number(it.qty || 0) * Number(it.unitPrice || 0),
        0
      ),
    [items]
  );

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreateError('');
    if (!customerId) {
      setCreateError('Vui lòng chọn khách hàng / nhà hàng.');
      return;
    }
    const cleanItems = items
      .filter((it) => it.description.trim() && Number(it.qty) > 0)
      .map((it) => ({
        description: it.description.trim(),
        qty: Number(it.qty),
        unit: it.unit.trim() || null,
        unitPrice: Number(it.unitPrice || 0),
      }));
    if (cleanItems.length === 0) {
      setCreateError('Hóa đơn cần ít nhất 1 dòng hạng mục hợp lệ.');
      return;
    }

    setCreating(true);
    try {
      await invoiceApi.create({
        customerId: Number(customerId),
        paidAmount: Number(paidAmount || 0),
        dueDate: dueDate || null,
        note: note.trim() || null,
        items: cleanItems,
      });
      setCreateOpen(false);
      setCustomerId('');
      setDueDate('');
      setPaidAmount('0');
      setNote('');
      setItems([{ description: '', qty: '1', unit: 'Máy', unitPrice: '150000' }]);
      loadInvoices();
    } catch (err) {
      setCreateError(err?.message || 'Không thể lập hóa đơn.');
    } finally {
      setCreating(false);
    }
  };

  const openDetail = async (id) => {
    setDetailLoading(true);
    setPayError('');
    try {
      const res = await invoiceApi.getById(id);
      setDetailInvoice(res);
      setPayAmount(String(res.remainingAmount || ''));
    } catch (err) {
      setError(err?.message || 'Không tải được chi tiết hóa đơn.');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    if (!detailInvoice || !Number(payAmount)) return;
    setPayError('');
    setPaying(true);
    try {
      const updated = await invoiceApi.recordPayment(detailInvoice.id, {
        amount: Number(payAmount),
      });
      setDetailInvoice(updated);
      setPayAmount(String(updated.remainingAmount || ''));
      loadInvoices();
    } catch (err) {
      setPayError(err?.message || 'Không thể ghi nhận thanh toán.');
    } finally {
      setPaying(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Hóa đơn & Công nợ"
        subtitle="Bảng kê dịch vụ nhà hàng, theo dõi thu một phần / thu đủ"
        rightAction={
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-[#0D9488] px-3.5 text-xs font-bold text-white shadow-sm hover:bg-[#0F766E]"
          >
            <Plus className="h-4 w-4" />
            <span>Lập hóa đơn</span>
          </button>
        }
      />

      <main className="space-y-4 px-4 pt-4 sm:px-6 lg:px-0 lg:pt-6">
        {/* Status Filter */}
        <div className="flex gap-2 overflow-x-auto rounded-2xl bg-white p-3 shadow-[0_4px_20px_rgba(15,41,66,0.05)]">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`min-h-[44px] shrink-0 rounded-xl px-4 text-xs font-semibold transition ${
                statusFilter === tab.key
                  ? 'bg-[#1E3A5F] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading && <LoadingState message="Đang tải danh sách hóa đơn..." />}

        {!loading && error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-center">
            <p className="text-xs font-medium text-rose-700">{error}</p>
            <button
              type="button"
              onClick={loadInvoices}
              className="mt-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Thử lại
            </button>
          </div>
        )}

        {!loading && !error && invoices.length === 0 && (
          <EmptyState
            icon={FileText}
            title="Chưa có hóa đơn nào"
            description="Tạo hóa đơn hoặc bảng kê dịch vụ theo tháng để theo dõi công nợ nhà hàng."
            action={
              <button
                type="button"
                onClick={openCreateModal}
                className="min-h-[44px] rounded-xl bg-[#0D9488] px-4 text-xs font-semibold text-white"
              >
                + Lập hóa đơn đầu tiên
              </button>
            }
          />
        )}

        {!loading && !error && invoices.length > 0 && (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {invoices.map((inv) => (
              <button
                key={inv.id}
                type="button"
                onClick={() => openDetail(inv.id)}
                className="rounded-2xl bg-white p-4 text-left shadow-[0_4px_20px_rgba(15,41,66,0.05)] transition hover:shadow-md active:scale-[0.99]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-bold text-[#0D9488]">{inv.invoiceCode}</p>
                    <p className="mt-0.5 truncate text-sm font-bold text-slate-900">
                      {inv.customerName || `Khách hàng #${inv.customerId}`}
                    </p>
                  </div>
                  <StatusBadge status={inv.status} />
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-[#F4F7FB] p-2.5 text-xs">
                  <div>
                    <p className="text-[10px] text-slate-500">Tổng tiền</p>
                    <p className="font-bold text-[#1E3A5F]">{formatVnd(inv.totalAmount)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500">Còn nợ</p>
                    <p
                      className={`font-bold ${
                        Number(inv.remainingAmount) > 0 ? 'text-rose-600' : 'text-emerald-600'
                      }`}
                    >
                      {formatVnd(inv.remainingAmount)}
                    </p>
                  </div>
                </div>

                {inv.dueDate && (
                  <p className="mt-2.5 flex items-center gap-1.5 text-[11px] text-slate-500">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    Hạn thanh toán: {formatDate(inv.dueDate)}
                  </p>
                )}
              </button>
            ))}
          </div>
        )}
      </main>

      {/* Create Invoice Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-[2px] lg:items-center lg:p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setCreateOpen(false)}
        >
          <div
            className="safe-bottom max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 pb-7 shadow-2xl lg:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Lập hóa đơn / Bảng kê</h3>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                aria-label="Đóng"
                className="flex h-11 w-11 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {createError && (
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{createError}</span>
              </div>
            )}

            <form onSubmit={handleCreate} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Khách hàng (Ưu tiên Nhà hàng / Sỉ) *
                </label>
                <select
                  required
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3 text-base sm:text-sm"
                >
                  <option value="">-- Chọn khách hàng --</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.customerType === 'WHOLESALE' ? '[Nhà hàng/Sỉ] ' : ''}
                      {c.name} ({c.phone})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Hạn thanh toán
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3 text-base sm:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Đã thu trước (VNĐ)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="10000"
                    value={paidAmount}
                    onChange={(e) => setPaidAmount(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3 text-base sm:text-sm"
                  />
                </div>
              </div>

              {/* Line Items */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700">
                    Chi tiết hạng mục *
                  </label>
                  <button
                    type="button"
                    onClick={addItem}
                    className="text-xs font-bold text-[#0D9488]"
                  >
                    + Thêm dòng
                  </button>
                </div>
                <div className="space-y-2.5">
                  {items.map((it, idx) => (
                    <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          required
                          value={it.description}
                          onChange={(e) => updateItem(idx, 'description', e.target.value)}
                          placeholder="VD: Vệ sinh điều hòa âm trần"
                          className="min-h-[42px] flex-1 rounded-xl border border-slate-200 bg-white px-3 text-base sm:text-sm"
                        />
                        {items.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeItem(idx)}
                            className="flex h-10 w-10 items-center justify-center rounded-xl text-rose-500 hover:bg-rose-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                      <div className="mt-2 grid grid-cols-3 gap-2">
                        <input
                          type="number"
                          step="0.001"
                          min="0.001"
                          required
                          value={it.qty}
                          onChange={(e) => updateItem(idx, 'qty', e.target.value)}
                          placeholder="SL"
                          className="min-h-[40px] rounded-xl border border-slate-200 bg-white px-2.5 text-base sm:text-sm"
                        />
                        <input
                          type="text"
                          value={it.unit}
                          onChange={(e) => updateItem(idx, 'unit', e.target.value)}
                          placeholder="Đơn vị"
                          className="min-h-[40px] rounded-xl border border-slate-200 bg-white px-2.5 text-base sm:text-sm"
                        />
                        <input
                          type="number"
                          step="1000"
                          min="0"
                          required
                          value={it.unitPrice}
                          onChange={(e) => updateItem(idx, 'unitPrice', e.target.value)}
                          placeholder="Đơn giá"
                          className="min-h-[40px] rounded-xl border border-slate-200 bg-white px-2.5 text-base sm:text-sm"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Ghi chú</label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Ghi chú bảng kê..."
                  className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3.5 text-base sm:text-sm"
                />
              </div>

              <div className="flex items-center justify-between rounded-xl bg-[#F4F7FB] px-4 py-3 text-sm font-bold text-[#1E3A5F]">
                <span>Tổng tạm tính</span>
                <span>{formatVnd(previewTotal)}</span>
              </div>

              <button
                type="submit"
                disabled={creating}
                className="min-h-[48px] w-full rounded-xl bg-gradient-to-r from-[#0D9488] to-[#0F766E] text-sm font-semibold text-white shadow-md disabled:opacity-60"
              >
                {creating ? 'Đang tạo hóa đơn...' : 'Xuất hóa đơn'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Invoice Detail & Payment Modal */}
      {(detailInvoice || detailLoading) && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-[2px] lg:items-center lg:p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setDetailInvoice(null)}
        >
          <div
            className="safe-bottom max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 pb-7 shadow-2xl lg:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            {detailLoading ? (
              <LoadingState message="Đang tải chi tiết hóa đơn..." />
            ) : (
              detailInvoice && (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs font-bold text-[#0D9488]">
                        {detailInvoice.invoiceCode}
                      </p>
                      <h3 className="text-base font-bold text-slate-900">
                        {detailInvoice.customerName}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDetailInvoice(null)}
                      aria-label="Đóng"
                      className="flex h-11 w-11 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-2 flex items-center gap-2">
                    <StatusBadge status={detailInvoice.status} />
                    {detailInvoice.dueDate && (
                      <span className="text-xs text-slate-500">
                        Hạn: {formatDate(detailInvoice.dueDate)}
                      </span>
                    )}
                  </div>

                  {/* Items */}
                  <div className="mt-4 space-y-2">
                    {detailInvoice.items?.map((it) => (
                      <div
                        key={it.id}
                        className="flex items-center justify-between rounded-xl bg-[#F4F7FB] px-3 py-2.5 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-slate-900">{it.description}</p>
                          <p className="text-slate-500">
                            {formatNumber(it.qty)} {it.unit || ''} × {formatVnd(it.unitPrice)}
                          </p>
                        </div>
                        <span className="font-bold text-[#1E3A5F]">{formatVnd(it.lineTotal)}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-slate-50 p-3 text-center text-xs">
                    <div>
                      <p className="text-slate-500">Tổng</p>
                      <p className="font-bold text-[#1E3A5F]">{formatVnd(detailInvoice.totalAmount)}</p>
                    </div>
                    <div>
                      <p className="text-slate-500">Đã thu</p>
                      <p className="font-bold text-emerald-600">{formatVnd(detailInvoice.paidAmount)}</p>
                    </div>
                    <div>
                      <p className="text-slate-500">Còn nợ</p>
                      <p className="font-bold text-rose-600">{formatVnd(detailInvoice.remainingAmount)}</p>
                    </div>
                  </div>

                  {detailInvoice.status !== 'PAID' && (
                    <form onSubmit={handleRecordPayment} className="mt-4 space-y-2.5 border-t border-slate-100 pt-4">
                      <p className="text-xs font-bold text-slate-800">Ghi nhận thanh toán</p>
                      {payError && (
                        <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">{payError}</p>
                      )}
                      <div className="flex gap-2">
                        <input
                          type="number"
                          min="1"
                          step="1000"
                          required
                          value={payAmount}
                          onChange={(e) => setPayAmount(e.target.value)}
                          placeholder="Số tiền khách trả"
                          className="min-h-[44px] flex-1 rounded-xl border border-slate-200 bg-[#F4F7FB] px-3 text-base sm:text-sm"
                        />
                        <button
                          type="submit"
                          disabled={paying}
                          className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl bg-[#0D9488] px-4 text-xs font-bold text-white disabled:opacity-60"
                        >
                          <CreditCard className="h-4 w-4" />
                          <span>{paying ? 'Đang lưu...' : 'Thu tiền'}</span>
                        </button>
                      </div>
                    </form>
                  )}
                </>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}
