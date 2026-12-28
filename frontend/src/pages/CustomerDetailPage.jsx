import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  Camera,
  Check,
  Copy,
  History,
  Loader2,
  MapPin,
  Phone,
  Plus,
  QrCode,
  Snowflake,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import { customerApi } from '../api/customerApi';
import { aiApi } from '../api/aiApi';
import { formatVnd } from '../utils/formatCurrency';
import { formatDateTime } from '../utils/formatDate';
import PageHeader from '../components/PageHeader';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import StatusBadge from '../components/StatusBadge';

const INITIAL_APPLIANCE = {
  type: 'Điều hòa treo tường',
  brand: '',
  model: '',
  btu: '',
  gasType: '',
  location: '',
};

export default function CustomerDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [customer, setCustomer] = useState(null);
  const [appliances, setAppliances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [form, setForm] = useState(INITIAL_APPLIANCE);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrNote, setOcrNote] = useState(null);

  const [copiedQr, setCopiedQr] = useState('');
  const [historyAppliance, setHistoryAppliance] = useState(null);
  const [historyItems, setHistoryItems] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [custRes, appRes] = await Promise.all([
        customerApi.getById(id),
        customerApi.getAppliances(id),
      ]);
      setCustomer(custRes);
      setAppliances(Array.isArray(appRes) ? appRes : []);
    } catch (err) {
      setError(err?.message || 'Không thể tải thông tin khách hàng.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleOcrFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setOcrLoading(true);
    setOcrNote(null);

    try {
      const base64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = String(reader.result || '');
          const commaIdx = result.indexOf(',');
          resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
        };
        reader.onerror = () => reject(new Error('Không đọc được ảnh tem máy.'));
        reader.readAsDataURL(file);
      });

      const res = await aiApi.ocrNameplate({
        imageBase64: base64,
        mimeType: file.type || 'image/jpeg',
      });

      setForm((prev) => ({
        ...prev,
        brand: res.brand || prev.brand,
        model: res.model || prev.model,
        btu: res.btu || prev.btu,
        gasType: res.gasType || prev.gasType,
      }));
      setOcrNote({
        mode: res.mode,
        text:
          res.confidenceNote ||
          (res.mode === 'AI'
            ? 'AI đã điền nháp thông số từ tem máy. Vui lòng kiểm tra lại trước khi lưu.'
            : 'Chế độ dự phòng: vui lòng nhập tay thông số tem máy.'),
      });
    } catch (err) {
      setOcrNote({
        mode: 'FALLBACK',
        text: err?.message || 'Không thể quét ảnh tem máy lúc này. Vui lòng điền tay.',
      });
    } finally {
      setOcrLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleCreateAppliance = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.type.trim()) {
      setFormError('Vui lòng nhập loại thiết bị.');
      return;
    }
    setSaving(true);
    try {
      await customerApi.createAppliance({
        customerId: Number(id),
        type: form.type.trim(),
        brand: form.brand.trim() || null,
        model: form.model.trim() || null,
        btu: form.btu.trim() || null,
        gasType: form.gasType.trim() || null,
        location: form.location.trim() || null,
      });
      setAddModalOpen(false);
      setForm(INITIAL_APPLIANCE);
      setOcrNote(null);
      loadData();
    } catch (err) {
      setFormError(err?.message || 'Không thể thêm thiết bị.');
    } finally {
      setSaving(false);
    }
  };

  const openRepairHistory = async (appliance) => {
    setHistoryAppliance(appliance);
    setHistoryLoading(true);
    setHistoryItems([]);
    try {
      const res = await customerApi.getApplianceRepairHistory(appliance.id);
      setHistoryItems(Array.isArray(res) ? res : []);
    } catch {
      setHistoryItems([]);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleCopyQr = async (qrCode) => {
    try {
      await navigator.clipboard.writeText(qrCode);
      setCopiedQr(qrCode);
      setTimeout(() => setCopiedQr(''), 1800);
    } catch {
      setCopiedQr('');
    }
  };

  return (
    <div>
      <PageHeader
        title={customer?.name || 'Chi tiết khách hàng'}
        subtitle={customer?.phone || 'Quản lý thiết bị & lịch sử sửa chữa'}
        backTo="/customers"
        rightAction={
          <button
            type="button"
            onClick={() => {
              setForm(INITIAL_APPLIANCE);
              setOcrNote(null);
              setFormError('');
              setAddModalOpen(true);
            }}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-[#0D9488] px-3.5 text-xs font-bold text-white shadow-sm hover:bg-[#0F766E]"
          >
            <Plus className="h-4 w-4" />
            <span>Thêm máy</span>
          </button>
        }
      />

      <main className="space-y-4 px-4 pt-4 sm:px-6 lg:px-0 lg:pt-6">
        {loading && <LoadingState message="Đang tải hồ sơ khách hàng..." />}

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

        {!loading && !error && customer && (
          <>
            {/* Customer Profile Summary */}
            <section className="rounded-2xl bg-white p-4 shadow-[0_4px_20px_rgba(15,41,66,0.05)] lg:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-slate-900">{customer.name}</h2>
                  <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                      <Phone className="h-3.5 w-3.5 text-[#0D9488]" />
                      {customer.phone}
                    </span>
                    {customer.address && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        {customer.address}
                      </span>
                    )}
                  </div>
                </div>
                <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-[#0F766E]">
                  {customer.customerType === 'WHOLESALE' ? 'Nhà hàng / Sỉ' : 'Khách lẻ'}
                </span>
              </div>
              {customer.note && (
                <p className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600">
                  {customer.note}
                </p>
              )}
            </section>

            {/* Appliances List */}
            <section>
              <div className="mb-2.5 flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900 lg:text-base">
                  Danh sách thiết bị ({appliances.length})
                </h2>
              </div>

              {appliances.length === 0 ? (
                <EmptyState
                  icon={Snowflake}
                  title="Khách hàng chưa có thiết bị nào"
                  description="Thêm điều hòa, tủ lạnh hoặc máy giặt để cấp mã QR dán lên máy."
                  action={
                    <button
                      type="button"
                      onClick={() => setAddModalOpen(true)}
                      className="min-h-[44px] rounded-xl bg-[#0D9488] px-4 text-xs font-semibold text-white"
                    >
                      + Thêm thiết bị mới
                    </button>
                  }
                />
              ) : (
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {appliances.map((a) => (
                    <div
                      key={a.id}
                      className="rounded-2xl bg-white p-4 shadow-[0_4px_20px_rgba(15,41,66,0.05)]"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                            <Snowflake className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-900">
                              {a.type} {a.brand ? `· ${a.brand}` : ''}
                            </p>
                            <p className="text-xs text-slate-500">
                              {[a.model, a.btu, a.gasType].filter(Boolean).join(' · ') || 'Chưa có thông số'}
                            </p>
                          </div>
                        </div>
                      </div>

                      {a.location && (
                        <p className="mt-2 text-xs text-slate-600">Vị trí: {a.location}</p>
                      )}

                      {/* QR Code Box */}
                      <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-[#F4F7FB] px-3 py-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <QrCode className="h-4 w-4 shrink-0 text-[#0D9488]" />
                          <span className="truncate font-mono text-[11px] text-slate-700">
                            {a.qrCode}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopyQr(a.qrCode)}
                          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0F766E] shadow-xs"
                        >
                          {copiedQr === a.qrCode ? (
                            <>
                              <Check className="h-3.5 w-3.5" /> Đã copy
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" /> Copy QR
                            </>
                          )}
                        </button>
                      </div>

                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => openRepairHistory(a)}
                          className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <History className="h-4 w-4 text-slate-500" />
                          <span>Lịch sử sửa</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate(`/repair-orders/new?applianceId=${a.id}`)}
                          className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#0D9488] text-xs font-semibold text-white hover:bg-[#0F766E]"
                        >
                          <Wrench className="h-4 w-4" />
                          <span>Lập phiếu sửa</span>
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

      {/* Add Appliance Modal (with AI OCR Nameplate) */}
      {addModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-[2px] lg:items-center lg:p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setAddModalOpen(false)}
        >
          <div
            className="safe-bottom max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 pb-7 shadow-2xl lg:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Thêm thiết bị mới</h3>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                aria-label="Đóng"
                className="flex h-11 w-11 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* AI OCR Button */}
            <div className="mt-3 rounded-2xl border border-[#0D9488]/25 bg-[#F0FDFA] p-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleOcrFileChange}
                className="hidden"
              />
              <button
                type="button"
                disabled={ocrLoading}
                onClick={() => fileInputRef.current?.click()}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#0D9488] px-3 text-xs font-bold text-white shadow-xs hover:bg-[#0F766E] disabled:opacity-60"
              >
                {ocrLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>AI đang đọc tem máy...</span>
                  </>
                ) : (
                  <>
                    <Camera className="h-4 w-4" />
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Quét ảnh tem bằng AI (OCR)</span>
                  </>
                )}
              </button>

              {ocrNote && (
                <div
                  className={`mt-2.5 rounded-xl px-3 py-2 text-xs ${
                    ocrNote.mode === 'AI'
                      ? 'bg-teal-100/70 text-teal-900'
                      : 'bg-amber-50 text-amber-800 border border-amber-200'
                  }`}
                >
                  {ocrNote.text}
                </div>
              )}
            </div>

            {formError && (
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-medium text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreateAppliance} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Loại thiết bị *
                </label>
                <input
                  type="text"
                  required
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  placeholder="VD: Điều hòa treo tường, Tủ lạnh, Máy giặt"
                  className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3.5 text-base text-slate-900 outline-none focus:border-[#0D9488] focus:bg-white sm:text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Hãng</label>
                  <input
                    type="text"
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                    placeholder="Daikin, LG..."
                    className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3 text-base text-slate-900 outline-none focus:border-[#0D9488] focus:bg-white sm:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Model</label>
                  <input
                    type="text"
                    value={form.model}
                    onChange={(e) => setForm({ ...form, model: e.target.value })}
                    placeholder="FTKA35..."
                    className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3 text-base text-slate-900 outline-none focus:border-[#0D9488] focus:bg-white sm:text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Công suất (BTU/HP)
                  </label>
                  <input
                    type="text"
                    value={form.btu}
                    onChange={(e) => setForm({ ...form, btu: e.target.value })}
                    placeholder="12000 BTU"
                    className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3 text-base text-slate-900 outline-none focus:border-[#0D9488] focus:bg-white sm:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Loại Gas</label>
                  <input
                    type="text"
                    value={form.gasType}
                    onChange={(e) => setForm({ ...form, gasType: e.target.value })}
                    placeholder="R32, R410A..."
                    className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3 text-base text-slate-900 outline-none focus:border-[#0D9488] focus:bg-white sm:text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Vị trí lắp đặt
                </label>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="Phòng ngủ tầng 2, Bếp nhà hàng..."
                  className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3.5 text-base text-slate-900 outline-none focus:border-[#0D9488] focus:bg-white sm:text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="min-h-[48px] w-full rounded-xl bg-gradient-to-r from-[#0D9488] to-[#0F766E] text-sm font-semibold text-white shadow-md disabled:opacity-60"
              >
                {saving ? 'Đang lưu...' : 'Lưu thiết bị & Sinh mã QR'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Repair History Modal */}
      {historyAppliance && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-[2px] lg:items-center lg:p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setHistoryAppliance(null)}
        >
          <div
            className="safe-bottom max-h-[85dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-[#F4F7FB] p-5 pb-7 shadow-2xl lg:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Lịch sử sửa chữa</h3>
                <p className="text-xs text-slate-500">
                  {historyAppliance.type} {historyAppliance.brand || ''} {historyAppliance.model || ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setHistoryAppliance(null)}
                aria-label="Đóng"
                className="flex h-11 w-11 items-center justify-center rounded-full text-slate-400 hover:bg-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4">
              {historyLoading && <LoadingState message="Đang tải lịch sử sửa chữa..." />}

              {!historyLoading && historyItems.length === 0 && (
                <EmptyState
                  icon={History}
                  title="Chưa có phiếu sửa chữa nào"
                  description="Thiết bị này chưa ghi nhận lần bảo dưỡng hay sửa chữa nào."
                />
              )}

              {!historyLoading && historyItems.length > 0 && (
                <div className="space-y-3">
                  {historyItems.map((order) => (
                    <div key={order.id} className="rounded-2xl bg-white p-4 shadow-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-500">
                          {formatDateTime(order.completedAt || order.createdAt)}
                        </span>
                        <StatusBadge status={order.status} />
                      </div>
                      <p className="mt-1.5 text-base font-bold text-[#1E3A5F]">
                        {formatVnd(order.totalAmount)}
                      </p>
                      <p className="text-xs text-slate-500">
                        Đã thu: {formatVnd(order.paidAmount)} · Còn nợ: {formatVnd(order.debtAmount)}
                      </p>
                      {order.warrantyUuid && (
                        <Link
                          to={`/warranty/${order.warrantyUuid}`}
                          className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D9488] hover:underline"
                        >
                          <QrCode className="h-3.5 w-3.5" />
                          Xem phiếu bảo hành QR
                        </Link>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
