import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Building2,
  ChevronRight,
  Edit3,
  MapPin,
  Phone,
  Plus,
  Search,
  User,
  Users,
  X,
} from 'lucide-react';
import { customerApi } from '../api/customerApi';
import PageHeader from '../components/PageHeader';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';

const TYPE_TABS = [
  { key: '', label: 'Tất cả' },
  { key: 'RETAIL', label: 'Khách lẻ' },
  { key: 'WHOLESALE', label: 'Nhà hàng / Sỉ' },
];

const INITIAL_FORM = {
  name: '',
  phone: '',
  address: '',
  customerType: 'RETAIL',
  note: '',
};

export default function CustomersPage() {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (keyword.trim()) params.keyword = keyword.trim();
      if (typeFilter) params.type = typeFilter;
      const res = await customerApi.list(params);
      setCustomers(Array.isArray(res) ? res : []);
    } catch (err) {
      setError(err?.message || 'Không thể tải danh sách khách hàng.');
    } finally {
      setLoading(false);
    }
  }, [keyword, typeFilter]);

  useEffect(() => {
    const timer = setTimeout(loadCustomers, 250);
    return () => clearTimeout(timer);
  }, [loadCustomers]);

  const openCreateModal = () => {
    setEditingCustomer(null);
    setForm(INITIAL_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (e, customer) => {
    e.stopPropagation();
    setEditingCustomer(customer);
    setForm({
      name: customer.name || '',
      phone: customer.phone || '',
      address: customer.address || '',
      customerType: customer.customerType || 'RETAIL',
      note: customer.note || '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.name.trim() || !form.phone.trim()) {
      setFormError('Vui lòng nhập đầy đủ tên và số điện thoại khách hàng.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        address: form.address.trim() || null,
        customerType: form.customerType,
        note: form.note.trim() || null,
      };
      if (editingCustomer) {
        await customerApi.update(editingCustomer.id, payload);
      } else {
        await customerApi.create(payload);
      }
      setModalOpen(false);
      loadCustomers();
    } catch (err) {
      setFormError(
        err?.status === 409
          ? err.message || 'Số điện thoại này đã tồn tại trong danh sách khách hàng.'
          : err?.message || 'Không thể lưu thông tin khách hàng.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Khách hàng & Thiết bị"
        subtitle={`${customers.length} hồ sơ khách hàng`}
        rightAction={
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-[#0D9488] px-3.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#0F766E]"
          >
            <Plus className="h-4 w-4" />
            <span>Thêm khách</span>
          </button>
        }
      />

      <main className="space-y-4 px-4 pt-4 sm:px-6 lg:px-0 lg:pt-6">
        {/* Search & Filter Bar */}
        <div className="space-y-3 rounded-2xl bg-white p-4 shadow-[0_4px_20px_rgba(15,41,66,0.05)] lg:flex lg:items-center lg:justify-between lg:gap-4 lg:space-y-0">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Tìm theo tên, SĐT hoặc địa chỉ..."
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] pl-10 pr-4 text-base text-slate-900 outline-none focus:border-[#0D9488] focus:bg-white sm:text-sm"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto pb-0.5">
            {TYPE_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setTypeFilter(tab.key)}
                className={`min-h-[44px] shrink-0 rounded-xl px-3.5 text-xs font-semibold transition ${
                  typeFilter === tab.key
                    ? 'bg-[#1E3A5F] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* List */}
        {loading && <LoadingState message="Đang tải danh sách khách hàng..." />}

        {!loading && error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-center">
            <p className="text-xs font-medium text-rose-700">{error}</p>
            <button
              type="button"
              onClick={loadCustomers}
              className="mt-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Thử lại
            </button>
          </div>
        )}

        {!loading && !error && customers.length === 0 && (
          <EmptyState
            icon={Users}
            title="Chưa tìm thấy khách hàng nào"
            description="Bấm 'Thêm khách' để lưu hồ sơ khách hàng và quản lý thiết bị điện lạnh."
            action={
              <button
                type="button"
                onClick={openCreateModal}
                className="min-h-[44px] rounded-xl bg-[#0D9488] px-4 text-xs font-semibold text-white"
              >
                + Thêm khách hàng đầu tiên
              </button>
            }
          />
        )}

        {!loading && !error && customers.length > 0 && (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {customers.map((c) => (
              <div
                key={c.id}
                onClick={() => navigate(`/customers/${c.id}`)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && navigate(`/customers/${c.id}`)}
                className="flex flex-col justify-between rounded-2xl bg-white p-4 shadow-[0_4px_20px_rgba(15,41,66,0.05)] transition hover:shadow-md active:scale-[0.99]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                        c.customerType === 'WHOLESALE'
                          ? 'bg-indigo-50 text-indigo-600'
                          : 'bg-teal-50 text-[#0D9488]'
                      }`}
                    >
                      {c.customerType === 'WHOLESALE' ? (
                        <Building2 className="h-5 w-5" />
                      ) : (
                        <User className="h-5 w-5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">{c.name}</p>
                      <span
                        className={`mt-0.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          c.customerType === 'WHOLESALE'
                            ? 'bg-indigo-50 text-indigo-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {c.customerType === 'WHOLESALE' ? 'Nhà hàng / Sỉ' : 'Khách lẻ'}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => openEditModal(e, c)}
                    aria-label="Sửa khách hàng"
                    className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                  <p className="flex items-center gap-2 font-medium text-slate-800">
                    <Phone className="h-3.5 w-3.5 text-[#0D9488]" />
                    {c.phone}
                  </p>
                  {c.address && (
                    <p className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span className="line-clamp-2">{c.address}</span>
                    </p>
                  )}
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs font-semibold text-[#0D9488]">
                  <span>Xem thiết bị &amp; lịch sử</span>
                  <ChevronRight className="h-4 w-4" />
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Add / Edit Customer Modal */}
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
              <h3 className="text-base font-bold text-slate-900">
                {editingCustomer ? 'Cập nhật khách hàng' : 'Thêm khách hàng mới'}
              </h3>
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

            <form onSubmit={handleSave} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Tên khách hàng / Nhà hàng *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="VD: Anh Hùng hoặc Nhà hàng Biển Đông"
                  className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3.5 text-base text-slate-900 outline-none focus:border-[#0D9488] focus:bg-white sm:text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Số điện thoại *
                </label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="VD: 0908123456"
                  className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3.5 text-base text-slate-900 outline-none focus:border-[#0D9488] focus:bg-white sm:text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Loại khách hàng
                </label>
                <select
                  value={form.customerType}
                  onChange={(e) => setForm({ ...form, customerType: e.target.value })}
                  className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3.5 text-base text-slate-900 outline-none focus:border-[#0D9488] focus:bg-white sm:text-sm"
                >
                  <option value="RETAIL">Khách lẻ (Hộ gia đình)</option>
                  <option value="WHOLESALE">Nhà hàng / Khách sỉ</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Địa chỉ</label>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="Số nhà, đường, phường/xã, quận/huyện"
                  className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3.5 text-base text-slate-900 outline-none focus:border-[#0D9488] focus:bg-white sm:text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Ghi chú</label>
                <textarea
                  rows={2}
                  value={form.note}
                  onChange={(e) => setForm({ ...form, note: e.target.value })}
                  placeholder="Ghi chú riêng (thời gian thuận tiện, yêu cầu...)"
                  className="w-full rounded-xl border border-slate-200 bg-[#F4F7FB] p-3 text-base text-slate-900 outline-none focus:border-[#0D9488] focus:bg-white sm:text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="min-h-[48px] w-full rounded-xl bg-gradient-to-r from-[#0D9488] to-[#0F766E] text-sm font-semibold text-white shadow-md disabled:opacity-60"
              >
                {saving ? 'Đang lưu...' : editingCustomer ? 'Lưu thay đổi' : 'Tạo khách hàng'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
