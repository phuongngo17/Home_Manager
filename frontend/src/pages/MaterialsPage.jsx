import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowDownToLine,
  Edit3,
  Package,
  Plus,
  Search,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import { materialApi } from '../api/materialApi';
import { formatNumber, formatVnd } from '../utils/formatCurrency';
import PageHeader from '../components/PageHeader';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import StatusBadge from '../components/StatusBadge';
import ConfirmModal from '../components/ConfirmModal';

const INITIAL_MATERIAL = {
  name: '',
  unit: 'mét',
  stockQty: '0',
  minStock: '0',
  avgCost: '0',
  defaultSalePrice: '0',
};

const INITIAL_STOCK_IN = {
  qty: '',
  unitCost: '',
  supplier: '',
  note: '',
};

const INITIAL_SERVICE = {
  name: '',
  unit: 'Lần',
  defaultPrice: '0',
};

export default function MaterialsPage() {
  const [activeTab, setActiveTab] = useState('materials'); // 'materials' | 'services'

  // Materials state
  const [keyword, setKeyword] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [materials, setMaterials] = useState([]);
  const [matLoading, setMatLoading] = useState(true);
  const [matError, setMatError] = useState('');

  const [matModalOpen, setMatModalOpen] = useState(false);
  const [editingMat, setEditingMat] = useState(null);
  const [matForm, setMatForm] = useState(INITIAL_MATERIAL);
  const [matFormError, setMatFormError] = useState('');
  const [matSaving, setMatSaving] = useState(false);

  const [stockInMat, setStockInMat] = useState(null);
  const [stockInForm, setStockInForm] = useState(INITIAL_STOCK_IN);
  const [stockInError, setStockInError] = useState('');
  const [stockInSaving, setStockInSaving] = useState(false);

  // Services state
  const [services, setServices] = useState([]);
  const [svcLoading, setSvcLoading] = useState(false);
  const [svcError, setSvcError] = useState('');
  const [svcModalOpen, setSvcModalOpen] = useState(false);
  const [editingSvc, setEditingSvc] = useState(null);
  const [svcForm, setSvcForm] = useState(INITIAL_SERVICE);
  const [svcFormError, setSvcFormError] = useState('');
  const [svcSaving, setSvcSaving] = useState(false);

  // Confirm soft-delete
  const [confirmTarget, setConfirmTarget] = useState(null); // { kind: 'material'|'service', item }
  const [deleting, setDeleting] = useState(false);

  const loadMaterials = useCallback(async () => {
    setMatLoading(true);
    setMatError('');
    try {
      const params = { lowStockOnly };
      if (keyword.trim()) params.keyword = keyword.trim();
      const res = await materialApi.list(params);
      setMaterials(Array.isArray(res) ? res : []);
    } catch (err) {
      setMatError(err?.message || 'Không thể tải danh sách kho vật tư.');
    } finally {
      setMatLoading(false);
    }
  }, [keyword, lowStockOnly]);

  const loadServices = useCallback(async () => {
    setSvcLoading(true);
    setSvcError('');
    try {
      const res = await materialApi.listServices();
      setServices(Array.isArray(res) ? res : []);
    } catch (err) {
      setSvcError(err?.message || 'Không thể tải danh mục dịch vụ chuẩn.');
    } finally {
      setSvcLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(loadMaterials, 220);
    return () => clearTimeout(t);
  }, [loadMaterials]);

  useEffect(() => {
    if (activeTab === 'services') {
      loadServices();
    }
  }, [activeTab, loadServices]);

  const openCreateMat = () => {
    setEditingMat(null);
    setMatForm(INITIAL_MATERIAL);
    setMatFormError('');
    setMatModalOpen(true);
  };

  const openEditMat = (m) => {
    setEditingMat(m);
    setMatForm({
      name: m.name || '',
      unit: m.unit || '',
      stockQty: String(m.stockQty ?? 0),
      minStock: String(m.minStock ?? 0),
      avgCost: String(m.avgCost ?? 0),
      defaultSalePrice: String(m.defaultSalePrice ?? 0),
    });
    setMatFormError('');
    setMatModalOpen(true);
  };

  const handleSaveMaterial = async (e) => {
    e.preventDefault();
    setMatFormError('');
    setMatSaving(true);
    try {
      const payload = {
        name: matForm.name.trim(),
        unit: matForm.unit.trim(),
        stockQty: Number(matForm.stockQty || 0),
        minStock: Number(matForm.minStock || 0),
        avgCost: Number(matForm.avgCost || 0),
        defaultSalePrice: Number(matForm.defaultSalePrice || 0),
      };
      if (editingMat) {
        await materialApi.update(editingMat.id, payload);
      } else {
        await materialApi.create(payload);
      }
      setMatModalOpen(false);
      loadMaterials();
    } catch (err) {
      setMatFormError(err?.message || 'Không thể lưu vật tư.');
    } finally {
      setMatSaving(false);
    }
  };

  const openStockIn = (m) => {
    setStockInMat(m);
    setStockInForm({
      qty: '',
      unitCost: String(m.avgCost ?? ''),
      supplier: '',
      note: '',
    });
    setStockInError('');
  };

  const handleStockInSubmit = async (e) => {
    e.preventDefault();
    setStockInError('');
    const qtyNum = Number(stockInForm.qty);
    const costNum = Number(stockInForm.unitCost);
    if (!qtyNum || qtyNum <= 0) {
      setStockInError('Số lượng nhập phải lớn hơn 0.');
      return;
    }
    if (Number.isNaN(costNum) || costNum < 0) {
      setStockInError('Đơn giá nhập không hợp lệ.');
      return;
    }
    setStockInSaving(true);
    try {
      await materialApi.stockIn(stockInMat.id, {
        qty: qtyNum,
        unitCost: costNum,
        supplier: stockInForm.supplier.trim() || null,
        note: stockInForm.note.trim() || null,
      });
      setStockInMat(null);
      loadMaterials();
    } catch (err) {
      setStockInError(err?.message || 'Không thể nhập kho.');
    } finally {
      setStockInSaving(false);
    }
  };

  const openCreateSvc = () => {
    setEditingSvc(null);
    setSvcForm(INITIAL_SERVICE);
    setSvcFormError('');
    setSvcModalOpen(true);
  };

  const openEditSvc = (s) => {
    setEditingSvc(s);
    setSvcForm({
      name: s.name || '',
      unit: s.unit || '',
      defaultPrice: String(s.defaultPrice ?? 0),
    });
    setSvcFormError('');
    setSvcModalOpen(true);
  };

  const handleSaveService = async (e) => {
    e.preventDefault();
    setSvcFormError('');
    setSvcSaving(true);
    try {
      const payload = {
        name: svcForm.name.trim(),
        unit: svcForm.unit.trim(),
        defaultPrice: Number(svcForm.defaultPrice || 0),
      };
      if (editingSvc) {
        await materialApi.updateService(editingSvc.id, payload);
      } else {
        await materialApi.createService(payload);
      }
      setSvcModalOpen(false);
      loadServices();
    } catch (err) {
      setSvcFormError(err?.message || 'Không thể lưu dịch vụ.');
    } finally {
      setSvcSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmTarget) return;
    setDeleting(true);
    try {
      if (confirmTarget.kind === 'material') {
        await materialApi.softDelete(confirmTarget.item.id);
        loadMaterials();
      } else {
        await materialApi.softDeleteService(confirmTarget.item.id);
        loadServices();
      }
      setConfirmTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Kho vật tư & Dịch vụ"
        subtitle="Theo dõi tồn kho lẻ, giá vốn bình quân & bảng giá chuẩn"
        rightAction={
          <button
            type="button"
            onClick={activeTab === 'materials' ? openCreateMat : openCreateSvc}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-[#0D9488] px-3.5 text-xs font-bold text-white shadow-sm hover:bg-[#0F766E]"
          >
            <Plus className="h-4 w-4" />
            <span>{activeTab === 'materials' ? 'Thêm vật tư' : 'Thêm dịch vụ'}</span>
          </button>
        }
      />

      <main className="space-y-4 px-4 pt-4 sm:px-6 lg:px-0 lg:pt-6">
        {/* Main Switch Tabs */}
        <div className="grid grid-cols-2 gap-2 rounded-2xl bg-white p-1.5 shadow-[0_4px_20px_rgba(15,41,66,0.05)] sm:max-w-md">
          <button
            type="button"
            onClick={() => setActiveTab('materials')}
            className={`min-h-[44px] rounded-xl text-xs font-bold transition ${
              activeTab === 'materials'
                ? 'bg-[#1E3A5F] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            Kho vật tư ({materials.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('services')}
            className={`min-h-[44px] rounded-xl text-xs font-bold transition ${
              activeTab === 'services'
                ? 'bg-[#1E3A5F] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            Dịch vụ chuẩn ({services.length})
          </button>
        </div>

        {/* TAB 1: MATERIALS */}
        {activeTab === 'materials' && (
          <>
            <div className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-[0_4px_20px_rgba(15,41,66,0.05)] sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Tìm tên vật tư (ống đồng, gas R32, tụ...)"
                  className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] pl-10 pr-4 text-base text-slate-900 outline-none focus:border-[#0D9488] focus:bg-white sm:text-sm"
                />
              </div>

              <button
                type="button"
                onClick={() => setLowStockOnly((v) => !v)}
                className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border px-4 text-xs font-semibold transition ${
                  lowStockOnly
                    ? 'border-rose-300 bg-rose-50 text-rose-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <AlertTriangle className="h-4 w-4" />
                <span>Sắp hết hàng</span>
              </button>
            </div>

            {matLoading && <LoadingState message="Đang tải kho vật tư..." />}

            {!matLoading && matError && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-center">
                <p className="text-xs font-medium text-rose-700">{matError}</p>
                <button
                  type="button"
                  onClick={loadMaterials}
                  className="mt-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white"
                >
                  Thử lại
                </button>
              </div>
            )}

            {!matLoading && !matError && materials.length === 0 && (
              <EmptyState
                icon={Package}
                title={lowStockOnly ? 'Không có vật tư nào dưới mức tối thiểu' : 'Kho vật tư chưa có dữ liệu'}
                description={
                  lowStockOnly
                    ? 'Tất cả vật tư hiện đang đủ tồn kho an toàn.'
                    : 'Bấm "Thêm vật tư" để quản lý ống đồng, gas, tụ điện và linh kiện.'
                }
              />
            )}

            {!matLoading && !matError && materials.length > 0 && (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                {materials.map((m) => (
                  <div
                    key={m.id}
                    className={`rounded-2xl bg-white p-4 shadow-[0_4px_20px_rgba(15,41,66,0.05)] ${
                      m.isLowStock ? 'ring-1 ring-rose-200' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900">{m.name}</p>
                        <p className="mt-0.5 text-xs text-slate-500">Đơn vị: {m.unit}</p>
                      </div>
                      {m.isLowStock && <StatusBadge status="LOW_STOCK" />}
                    </div>

                    <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-[#F4F7FB] p-2.5 text-center">
                      <div>
                        <p className="text-[10px] font-medium text-slate-500">Tồn kho</p>
                        <p
                          className={`mt-0.5 text-sm font-bold ${
                            m.isLowStock ? 'text-rose-600' : 'text-[#1E3A5F]'
                          }`}
                        >
                          {formatNumber(m.stockQty)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-medium text-slate-500">Giá vốn BQ</p>
                        <p className="mt-0.5 text-xs font-bold text-slate-800">
                          {formatVnd(m.avgCost)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-medium text-slate-500">Giá bán</p>
                        <p className="mt-0.5 text-xs font-bold text-[#0D9488]">
                          {formatVnd(m.defaultSalePrice)}
                        </p>
                      </div>
                    </div>

                    <p className="mt-2 text-[11px] text-slate-400">
                      Định mức cảnh báo tối thiểu: {formatNumber(m.minStock)} {m.unit}
                    </p>

                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openStockIn(m)}
                        className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0D9488] text-xs font-semibold text-white hover:bg-[#0F766E]"
                      >
                        <ArrowDownToLine className="h-4 w-4" />
                        <span>Nhập kho</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditMat(m)}
                        aria-label="Sửa vật tư"
                        className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmTarget({ kind: 'material', item: m })}
                        aria-label="Ẩn vật tư"
                        className="flex h-11 w-11 items-center justify-center rounded-xl border border-rose-200 text-rose-500 hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* TAB 2: SERVICE CATALOG */}
        {activeTab === 'services' && (
          <>
            {svcLoading && <LoadingState message="Đang tải danh mục dịch vụ..." />}

            {!svcLoading && svcError && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-center">
                <p className="text-xs font-medium text-rose-700">{svcError}</p>
              </div>
            )}

            {!svcLoading && !svcError && services.length === 0 && (
              <EmptyState
                icon={Wrench}
                title="Chưa có dịch vụ chuẩn nào"
                description="Thêm bảng giá dịch vụ vệ sinh, nạp gas, tháo lắp để tra nhanh khi báo giá."
              />
            )}

            {!svcLoading && !svcError && services.length > 0 && (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                {services.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-[0_4px_20px_rgba(15,41,66,0.05)]"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900">{s.name}</p>
                      <p className="mt-1 text-xs font-semibold text-[#0D9488]">
                        {formatVnd(s.defaultPrice)} / {s.unit}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditSvc(s)}
                        aria-label="Sửa dịch vụ"
                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmTarget({ kind: 'service', item: s })}
                        aria-label="Ẩn dịch vụ"
                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-rose-200 text-rose-500 hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {/* Add / Edit Material Modal */}
      {matModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-[2px] lg:items-center lg:p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setMatModalOpen(false)}
        >
          <div
            className="safe-bottom w-full max-w-md rounded-t-3xl bg-white p-5 pb-7 shadow-2xl lg:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                {editingMat ? 'Sửa vật tư' : 'Thêm vật tư mới'}
              </h3>
              <button
                type="button"
                onClick={() => setMatModalOpen(false)}
                aria-label="Đóng"
                className="flex h-11 w-11 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {matFormError && (
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{matFormError}</span>
              </div>
            )}

            <form onSubmit={handleSaveMaterial} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Tên vật tư *
                </label>
                <input
                  type="text"
                  required
                  value={matForm.name}
                  onChange={(e) => setMatForm({ ...matForm, name: e.target.value })}
                  placeholder="VD: Ống đồng phi 6-10, Gas R32..."
                  className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3.5 text-base sm:text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Đơn vị *
                  </label>
                  <input
                    type="text"
                    required
                    value={matForm.unit}
                    onChange={(e) => setMatForm({ ...matForm, unit: e.target.value })}
                    placeholder="mét, kg, cái..."
                    className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3 text-base sm:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Tồn tối thiểu
                  </label>
                  <input
                    type="number"
                    step="0.001"
                    min="0"
                    value={matForm.minStock}
                    onChange={(e) => setMatForm({ ...matForm, minStock: e.target.value })}
                    className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3 text-base sm:text-sm"
                  />
                </div>
              </div>

              {!editingMat && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Tồn kho ban đầu (hỗ trợ số lẻ)
                  </label>
                  <input
                    type="number"
                    step="0.001"
                    min="0"
                    value={matForm.stockQty}
                    onChange={(e) => setMatForm({ ...matForm, stockQty: e.target.value })}
                    className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3 text-base sm:text-sm"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Giá vốn BQ (VNĐ)
                  </label>
                  <input
                    type="number"
                    step="1000"
                    min="0"
                    value={matForm.avgCost}
                    onChange={(e) => setMatForm({ ...matForm, avgCost: e.target.value })}
                    className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3 text-base sm:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Giá bán mặc định (VNĐ)
                  </label>
                  <input
                    type="number"
                    step="1000"
                    min="0"
                    value={matForm.defaultSalePrice}
                    onChange={(e) => setMatForm({ ...matForm, defaultSalePrice: e.target.value })}
                    className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3 text-base sm:text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={matSaving}
                className="min-h-[48px] w-full rounded-xl bg-gradient-to-r from-[#0D9488] to-[#0F766E] text-sm font-semibold text-white shadow-md disabled:opacity-60"
              >
                {matSaving ? 'Đang lưu...' : editingMat ? 'Cập nhật vật tư' : 'Lưu vật tư mới'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Stock-In Modal */}
      {stockInMat && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-[2px] lg:items-center lg:p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setStockInMat(null)}
        >
          <div
            className="safe-bottom w-full max-w-md rounded-t-3xl bg-white p-5 pb-7 shadow-2xl lg:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Nhập kho vật tư</h3>
                <p className="text-xs text-slate-500">
                  {stockInMat.name} (Hiện còn: {formatNumber(stockInMat.stockQty)} {stockInMat.unit})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStockInMat(null)}
                aria-label="Đóng"
                className="flex h-11 w-11 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {stockInError && (
              <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {stockInError}
              </div>
            )}

            <form onSubmit={handleStockInSubmit} className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Số lượng nhập ({stockInMat.unit}) *
                  </label>
                  <input
                    type="number"
                    step="0.001"
                    min="0.001"
                    required
                    value={stockInForm.qty}
                    onChange={(e) => setStockInForm({ ...stockInForm, qty: e.target.value })}
                    placeholder="VD: 2.5"
                    className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3 text-base sm:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Đơn giá nhập (VNĐ) *
                  </label>
                  <input
                    type="number"
                    step="1000"
                    min="0"
                    required
                    value={stockInForm.unitCost}
                    onChange={(e) => setStockInForm({ ...stockInForm, unitCost: e.target.value })}
                    placeholder="VD: 120000"
                    className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3 text-base sm:text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Nhà cung cấp
                </label>
                <input
                  type="text"
                  value={stockInForm.supplier}
                  onChange={(e) => setStockInForm({ ...stockInForm, supplier: e.target.value })}
                  placeholder="Tên đại lý / cửa hàng vật tư"
                  className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3.5 text-base sm:text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Ghi chú</label>
                <input
                  type="text"
                  value={stockInForm.note}
                  onChange={(e) => setStockInForm({ ...stockInForm, note: e.target.value })}
                  placeholder="Ghi chú lô hàng..."
                  className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3.5 text-base sm:text-sm"
                />
              </div>

              <p className="rounded-xl bg-teal-50/70 px-3 py-2 text-[11px] text-teal-800">
                Hệ thống sẽ tự động cộng tồn kho và tính lại giá vốn bình quân gia quyền.
              </p>

              <button
                type="submit"
                disabled={stockInSaving}
                className="min-h-[48px] w-full rounded-xl bg-gradient-to-r from-[#0D9488] to-[#0F766E] text-sm font-semibold text-white shadow-md disabled:opacity-60"
              >
                {stockInSaving ? 'Đang nhập kho...' : 'Xác nhận nhập kho'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Service Modal */}
      {svcModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-[2px] lg:items-center lg:p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setSvcModalOpen(false)}
        >
          <div
            className="safe-bottom w-full max-w-md rounded-t-3xl bg-white p-5 pb-7 shadow-2xl lg:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                {editingSvc ? 'Sửa dịch vụ chuẩn' : 'Thêm dịch vụ chuẩn'}
              </h3>
              <button
                type="button"
                onClick={() => setSvcModalOpen(false)}
                aria-label="Đóng"
                className="flex h-11 w-11 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {svcFormError && (
              <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {svcFormError}
              </div>
            )}

            <form onSubmit={handleSaveService} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Tên dịch vụ *
                </label>
                <input
                  type="text"
                  required
                  value={svcForm.name}
                  onChange={(e) => setSvcForm({ ...svcForm, name: e.target.value })}
                  placeholder="VD: Vệ sinh điều hòa treo tường"
                  className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3.5 text-base sm:text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Đơn vị *
                  </label>
                  <input
                    type="text"
                    required
                    value={svcForm.unit}
                    onChange={(e) => setSvcForm({ ...svcForm, unit: e.target.value })}
                    placeholder="Máy, Lần, Bộ..."
                    className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3 text-base sm:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Đơn giá chuẩn (VNĐ) *
                  </label>
                  <input
                    type="number"
                    step="1000"
                    min="0"
                    required
                    value={svcForm.defaultPrice}
                    onChange={(e) => setSvcForm({ ...svcForm, defaultPrice: e.target.value })}
                    className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3 text-base sm:text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={svcSaving}
                className="min-h-[48px] w-full rounded-xl bg-gradient-to-r from-[#0D9488] to-[#0F766E] text-sm font-semibold text-white shadow-md disabled:opacity-60"
              >
                {svcSaving ? 'Đang lưu...' : 'Lưu dịch vụ'}
              </button>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(confirmTarget)}
        title={confirmTarget?.kind === 'material' ? 'Ẩn vật tư khỏi danh sách?' : 'Ẩn dịch vụ chuẩn?'}
        message={`Mục "${confirmTarget?.item?.name || ''}" sẽ được ẩn (soft-delete) và không ảnh hưởng lịch sử hóa đơn/phiếu sửa cũ.`}
        confirmLabel="Xác nhận ẩn"
        danger
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmTarget(null)}
      />
    </div>
  );
}
