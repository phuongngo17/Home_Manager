import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Plus,
  QrCode,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { customerApi } from '../api/customerApi';
import { materialApi } from '../api/materialApi';
import { repairOrderApi } from '../api/repairOrderApi';
import { aiApi } from '../api/aiApi';
import { formatNumber, formatVnd } from '../utils/formatCurrency';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import ConfirmModal from '../components/ConfirmModal';
import ZaloDraftModal from '../components/ZaloDraftModal';

export default function RepairOrdersPage() {
  const [searchParams] = useSearchParams();
  const initialApplianceId = searchParams.get('applianceId') || '';

  const [customers, setCustomers] = useState([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [appliances, setAppliances] = useState([]);
  const [selectedApplianceId, setSelectedApplianceId] = useState(initialApplianceId);
  const [selectedApplianceInfo, setSelectedApplianceInfo] = useState(null);

  const [qrInput, setQrInput] = useState('');
  const [qrMessage, setQrMessage] = useState('');

  const [materials, setMaterials] = useState([]);
  const [laborFee, setLaborFee] = useState('150000');
  const [extraFee, setExtraFee] = useState('0');
  const [paidAmount, setPaidAmount] = useState('0');
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [items, setItems] = useState([]);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [createdOrder, setCreatedOrder] = useState(null);

  // Post-create actions
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState('CASH');
  const [payLoading, setPayLoading] = useState(false);
  const [actionError, setActionError] = useState('');
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);

  // Zalo AI Draft modal
  const [zaloOpen, setZaloOpen] = useState(false);
  const [zaloLoading, setZaloLoading] = useState(false);
  const [zaloError, setZaloError] = useState('');
  const [zaloDraft, setZaloDraft] = useState(null);

  useEffect(() => {
    Promise.all([customerApi.list(), materialApi.list()])
      .then(([custRes, matRes]) => {
        setCustomers(Array.isArray(custRes) ? custRes : []);
        setMaterials(Array.isArray(matRes) ? matRes : []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedCustomerId) {
      setAppliances([]);
      return;
    }
    customerApi
      .getAppliances(selectedCustomerId)
      .then((res) => setAppliances(Array.isArray(res) ? res : []))
      .catch(() => setAppliances([]));
  }, [selectedCustomerId]);

  const handleLookupQr = async () => {
    if (!qrInput.trim()) return;
    setQrMessage('');
    try {
      const res = await customerApi.lookupApplianceByQr(qrInput.trim());
      if (res?.customer?.id) {
        setSelectedCustomerId(String(res.customer.id));
      }
      if (res?.appliance?.id) {
        setSelectedApplianceId(String(res.appliance.id));
        setSelectedApplianceInfo(res);
      }
      setQrMessage(`Đã tìm thấy: ${res?.appliance?.type || ''} ${res?.appliance?.brand || ''} (${res?.customer?.name || ''})`);
    } catch (err) {
      setQrMessage(err?.message || 'Không tìm thấy thiết bị với mã QR này.');
    }
  };

  const addItemRow = () => {
    setItems((prev) => [
      ...prev,
      { materialId: '', qty: '1', unitPrice: '', warrantyMonths: '6' },
    ]);
  };

  const updateItemRow = (index, field, value) => {
    setItems((prev) =>
      prev.map((row, idx) => {
        if (idx !== index) return row;
        const next = { ...row, [field]: value };
        if (field === 'materialId') {
          const mat = materials.find((m) => String(m.id) === String(value));
          if (mat) {
            next.unitPrice = String(mat.defaultSalePrice ?? 0);
          }
        }
        return next;
      })
    );
  };

  const removeItemRow = (index) => {
    setItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const previewMaterialFee = useMemo(() => {
    return items.reduce((sum, row) => {
      const q = Number(row.qty || 0);
      const p = Number(row.unitPrice || 0);
      return sum + (Number.isNaN(q * p) ? 0 : q * p);
    }, 0);
  }, [items]);

  const previewTotal = useMemo(() => {
    return Number(laborFee || 0) + Number(extraFee || 0) + previewMaterialFee;
  }, [laborFee, extraFee, previewMaterialFee]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);

    try {
      const cleanItems = items
        .filter((row) => row.materialId && Number(row.qty) > 0)
        .map((row) => ({
          materialId: Number(row.materialId),
          qty: Number(row.qty),
          unitPrice: row.unitPrice !== '' ? Number(row.unitPrice) : null,
          warrantyMonths: Number(row.warrantyMonths || 0),
        }));

      const payload = {
        applianceId: selectedApplianceId ? Number(selectedApplianceId) : null,
        laborFee: Number(laborFee || 0),
        extraFee: Number(extraFee || 0),
        paidAmount: Number(paidAmount || 0),
        paymentMethod: Number(paidAmount || 0) > 0 ? paymentMethod : null,
        status: 'COMPLETED',
        items: cleanItems,
      };

      const res = await repairOrderApi.create(payload);
      setCreatedOrder(res);
      setPayAmount(String(res.debtAmount || ''));
      setActionError('');
    } catch (err) {
      setFormError(
        err?.status === 409
          ? err.message || 'Vật tư không đủ tồn kho. Giao dịch đã được hoàn tác an toàn.'
          : err?.message || 'Không thể lập phiếu sửa chữa.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    if (!createdOrder || !Number(payAmount)) return;
    setPayLoading(true);
    setActionError('');
    try {
      const updated = await repairOrderApi.recordPayment(createdOrder.id, {
        amount: Number(payAmount),
        paymentMethod: payMethod,
      });
      setCreatedOrder(updated);
      setPayAmount(String(updated.debtAmount || ''));
    } catch (err) {
      setActionError(err?.message || 'Không thể ghi nhận thanh toán.');
    } finally {
      setPayLoading(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!createdOrder) return;
    setCancelLoading(true);
    setActionError('');
    try {
      const updated = await repairOrderApi.cancel(createdOrder.id);
      setCreatedOrder(updated);
      setCancelConfirmOpen(false);
    } catch (err) {
      setActionError(err?.message || 'Không thể hủy phiếu sửa chữa.');
      setCancelConfirmOpen(false);
    } finally {
      setCancelLoading(false);
    }
  };

  const handleOpenZaloThanks = async () => {
    if (!createdOrder) return;
    setZaloOpen(true);
    setZaloLoading(true);
    setZaloError('');
    setZaloDraft(null);

    const cust =
      selectedApplianceInfo?.customer ||
      customers.find((c) => String(c.id) === String(selectedCustomerId));
    const app =
      selectedApplianceInfo?.appliance ||
      appliances.find((a) => String(a.id) === String(selectedApplianceId));
    const warrantyUrl = `${window.location.origin}/warranty/${createdOrder.warrantyUuid}`;

    try {
      const res = await aiApi.zaloDraft({
        type: 'WARRANTY_THANKS',
        customerName: cust?.name || 'Quý khách',
        applianceName: app ? `${app.type} ${app.brand || ''}`.trim() : 'thiết bị điện lạnh',
        amount: createdOrder.totalAmount,
        warrantyLink: warrantyUrl,
      });
      setZaloDraft(res);
    } catch (err) {
      setZaloError(err?.message || 'Không thể tạo bản nháp tin nhắn Zalo.');
    } finally {
      setZaloLoading(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Lập phiếu sửa chữa"
        subtitle="Tự động trừ kho (@Transactional) & phát hành QR bảo hành"
      />

      <main className="space-y-4 px-4 pt-4 sm:px-6 lg:px-0 lg:pt-6">
        {createdOrder ? (
          <section className="mx-auto max-w-2xl space-y-4 rounded-3xl bg-white p-5 shadow-[0_6px_25px_rgba(15,41,66,0.08)] lg:p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Phiếu sửa chữa #{createdOrder.id}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Đã chốt phiếu &amp; cập nhật tồn kho thành công
                  </p>
                </div>
              </div>
              <StatusBadge status={createdOrder.status} />
            </div>

            {actionError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
                {actionError}
              </div>
            )}

            <div className="grid grid-cols-3 gap-2.5 rounded-2xl bg-[#F4F7FB] p-3.5 text-center">
              <div>
                <p className="text-[11px] text-slate-500">Tổng tiền</p>
                <p className="mt-0.5 text-sm font-bold text-[#1E3A5F]">
                  {formatVnd(createdOrder.totalAmount)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500">Đã thu</p>
                <p className="mt-0.5 text-sm font-bold text-emerald-600">
                  {formatVnd(createdOrder.paidAmount)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500">Còn nợ</p>
                <p className="mt-0.5 text-sm font-bold text-rose-600">
                  {formatVnd(createdOrder.debtAmount)}
                </p>
              </div>
            </div>

            {/* Public Warranty QR Link */}
            <div className="rounded-2xl border border-[#0D9488]/25 bg-[#F0FDFA] p-3.5">
              <p className="text-xs font-bold text-[#0F766E]">Link bảo hành điện tử (QR công khai)</p>
              <Link
                to={`/warranty/${createdOrder.warrantyUuid}`}
                className="mt-1 flex items-center gap-1.5 break-all font-mono text-xs text-[#0D9488] underline"
              >
                <QrCode className="h-4 w-4 shrink-0" />
                <span>/warranty/{createdOrder.warrantyUuid}</span>
              </Link>
            </div>

            {/* Record Payment if remaining debt > 0 and not cancelled */}
            {createdOrder.status !== 'CANCELLED' && Number(createdOrder.debtAmount) > 0 && (
              <form
                onSubmit={handleRecordPayment}
                className="space-y-3 rounded-2xl border border-slate-200 p-3.5"
              >
                <p className="text-xs font-bold text-slate-800">Ghi nhận thu tiền thêm</p>
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="number"
                    min="1"
                    step="1000"
                    required
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                    placeholder="Số tiền thu (VNĐ)"
                    className="min-h-[44px] rounded-xl border border-slate-200 bg-[#F4F7FB] px-3 text-base sm:text-sm"
                  />
                  <select
                    value={payMethod}
                    onChange={(e) => setPayMethod(e.target.value)}
                    className="min-h-[44px] rounded-xl border border-slate-200 bg-[#F4F7FB] px-3 text-base sm:text-sm"
                  >
                    <option value="CASH">Tiền mặt</option>
                    <option value="TRANSFER">Chuyển khoản</option>
                  </select>
                </div>
                <button
                  type="submit"
                  disabled={payLoading}
                  className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#1E3A5F] text-xs font-bold text-white disabled:opacity-60"
                >
                  <CreditCard className="h-4 w-4" />
                  <span>{payLoading ? 'Đang ghi nhận...' : 'Xác nhận thu tiền'}</span>
                </button>
              </form>
            )}

            {/* Action Buttons */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <button
                type="button"
                onClick={handleOpenZaloThanks}
                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#0D9488] px-3 text-xs font-bold text-white hover:bg-[#0F766E]"
              >
                <Sparkles className="h-4 w-4" />
                <span>Soạn Zalo cảm ơn</span>
              </button>

              {createdOrder.status !== 'CANCELLED' && (
                <button
                  type="button"
                  onClick={() => setCancelConfirmOpen(true)}
                  className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 text-xs font-bold text-rose-700 hover:bg-rose-100"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Hủy phiếu hoàn kho</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setCreatedOrder(null);
                  setItems([]);
                  setPaidAmount('0');
                }}
                className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                + Lập phiếu khác
              </button>
            </div>
          </section>
        ) : (
          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:items-start">
            {/* Left 2 cols: Equipment & Material items */}
            <div className="space-y-4 lg:col-span-2">
              {/* Quick QR Appliance Lookup */}
              <div className="rounded-2xl bg-white p-4 shadow-[0_4px_20px_rgba(15,41,66,0.05)]">
                <h2 className="text-sm font-bold text-slate-900">1. Chọn khách hàng &amp; thiết bị</h2>

                <div className="mt-3 flex gap-2">
                  <div className="relative flex-1">
                    <QrCode className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0D9488]" />
                    <input
                      type="text"
                      value={qrInput}
                      onChange={(e) => setQrInput(e.target.value)}
                      placeholder="Nhập mã QR dán trên máy để chọn nhanh..."
                      className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] pl-9 pr-3 text-base sm:text-sm"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleLookupQr}
                    className="inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-xl bg-[#1E3A5F] px-3.5 text-xs font-semibold text-white"
                  >
                    <Search className="h-4 w-4" />
                    <span>Tra QR</span>
                  </button>
                </div>
                {qrMessage && <p className="mt-1.5 text-xs font-medium text-[#0D9488]">{qrMessage}</p>}

                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">Khách hàng</label>
                    <select
                      value={selectedCustomerId}
                      onChange={(e) => {
                        setSelectedCustomerId(e.target.value);
                        setSelectedApplianceId('');
                      }}
                      className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3 text-base sm:text-sm"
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
                    <label className="mb-1 block text-xs font-semibold text-slate-700">Thiết bị</label>
                    <select
                      value={selectedApplianceId}
                      onChange={(e) => setSelectedApplianceId(e.target.value)}
                      className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3 text-base sm:text-sm"
                    >
                      <option value="">-- Không gắn máy cụ thể --</option>
                      {appliances.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.type} {a.brand || ''} {a.model || ''}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Materials Used */}
              <div className="rounded-2xl bg-white p-4 shadow-[0_4px_20px_rgba(15,41,66,0.05)]">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-slate-900">2. Vật tư thay thế (tự trừ kho)</h2>
                  <button
                    type="button"
                    onClick={addItemRow}
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-xl bg-teal-50 px-3 text-xs font-bold text-[#0F766E] hover:bg-teal-100"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Thêm vật tư</span>
                  </button>
                </div>

                {items.length === 0 ? (
                  <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
                    Chưa chọn vật tư nào (chỉ tính tiền công &amp; phụ phí nếu làm vệ sinh).
                  </p>
                ) : (
                  <div className="mt-3 space-y-3">
                    {items.map((row, idx) => (
                      <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50/50 p-3">
                        <div className="flex items-center gap-2">
                          <select
                            required
                            value={row.materialId}
                            onChange={(e) => updateItemRow(idx, 'materialId', e.target.value)}
                            className="min-h-[44px] flex-1 rounded-xl border border-slate-200 bg-white px-3 text-base sm:text-sm"
                          >
                            <option value="">-- Chọn vật tư kho --</option>
                            {materials.map((m) => (
                              <option key={m.id} value={m.id}>
                                {m.name} (còn {formatNumber(m.stockQty)} {m.unit})
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => removeItemRow(idx)}
                            aria-label="Xóa dòng"
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-rose-500 hover:bg-rose-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-2.5 grid grid-cols-3 gap-2">
                          <div>
                            <label className="mb-1 block text-[11px] font-medium text-slate-500">SL</label>
                            <input
                              type="number"
                              step="0.001"
                              min="0.001"
                              required
                              value={row.qty}
                              onChange={(e) => updateItemRow(idx, 'qty', e.target.value)}
                              className="min-h-[42px] w-full rounded-xl border border-slate-200 bg-white px-2.5 text-base sm:text-sm"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[11px] font-medium text-slate-500">Đơn giá</label>
                            <input
                              type="number"
                              step="1000"
                              min="0"
                              value={row.unitPrice}
                              onChange={(e) => updateItemRow(idx, 'unitPrice', e.target.value)}
                              className="min-h-[42px] w-full rounded-xl border border-slate-200 bg-white px-2.5 text-base sm:text-sm"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[11px] font-medium text-slate-500">BH (tháng)</label>
                            <input
                              type="number"
                              min="0"
                              value={row.warrantyMonths}
                              onChange={(e) => updateItemRow(idx, 'warrantyMonths', e.target.value)}
                              className="min-h-[42px] w-full rounded-xl border border-slate-200 bg-white px-2.5 text-base sm:text-sm"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right col: Fees & Submit */}
            <div className="space-y-4 rounded-2xl bg-white p-4 shadow-[0_4px_20px_rgba(15,41,66,0.05)] lg:sticky lg:top-6">
              <h2 className="text-sm font-bold text-slate-900">3. Chi phí &amp; Thanh toán</h2>

              {formError && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-medium text-rose-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Tiền công (VNĐ)</label>
                  <input
                    type="number"
                    step="10000"
                    min="0"
                    value={laborFee}
                    onChange={(e) => setLaborFee(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3.5 text-base sm:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Phụ phí (VNĐ)</label>
                  <input
                    type="number"
                    step="10000"
                    min="0"
                    value={extraFee}
                    onChange={(e) => setExtraFee(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3.5 text-base sm:text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">Khách trả ngay</label>
                    <input
                      type="number"
                      step="10000"
                      min="0"
                      value={paidAmount}
                      onChange={(e) => setPaidAmount(e.target.value)}
                      className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3 text-base sm:text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">Hình thức</label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3 text-base sm:text-sm"
                    >
                      <option value="CASH">Tiền mặt</option>
                      <option value="TRANSFER">Chuyển khoản</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 rounded-2xl bg-[#F4F7FB] p-3.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Tiền vật tư (tạm tính)</span>
                  <span className="font-semibold">{formatVnd(previewMaterialFee)}</span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-[#1E3A5F]">
                  <span>Tổng tạm tính</span>
                  <span>{formatVnd(previewTotal)}</span>
                </div>
                <p className="text-[10px] text-slate-400">
                  Backend sẽ tính tổng chính thức &amp; kiểm tra tồn kho khi chốt phiếu.
                </p>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="min-h-[48px] w-full rounded-xl bg-gradient-to-r from-[#0D9488] to-[#0F766E] text-sm font-bold text-white shadow-md disabled:opacity-60"
              >
                {submitting ? 'Đang chốt phiếu & trừ kho...' : 'Chốt phiếu sửa chữa'}
              </button>
            </div>
          </form>
        )}
      </main>

      <ConfirmModal
        isOpen={cancelConfirmOpen}
        title="Hủy phiếu & Hoàn kho vật tư?"
        message="Phiếu sửa chữa sẽ chuyển sang trạng thái Đã hủy và tự động cộng trả lại toàn bộ vật tư vào kho."
        confirmLabel="Xác nhận hủy"
        danger
        loading={cancelLoading}
        onConfirm={handleCancelOrder}
        onCancel={() => setCancelConfirmOpen(false)}
      />

      <ZaloDraftModal
        isOpen={zaloOpen}
        onClose={() => setZaloOpen(false)}
        loading={zaloLoading}
        error={zaloError}
        draft={zaloDraft}
      />
    </div>
  );
}
