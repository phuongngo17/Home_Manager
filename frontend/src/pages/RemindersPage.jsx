import { useCallback, useEffect, useState } from 'react';
import { HeartHandshake, Phone, ShieldAlert, Sparkles } from 'lucide-react';
import { reportApi } from '../api/reportApi';
import { aiApi } from '../api/aiApi';
import { formatDate } from '../utils/formatDate';
import PageHeader from '../components/PageHeader';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import ZaloDraftModal from '../components/ZaloDraftModal';

export default function RemindersPage() {
  const [activeTab, setActiveTab] = useState('maintenance'); // 'maintenance' | 'warranty'
  const [months, setMonths] = useState(3);
  const [days, setDays] = useState(7);

  const [maintenanceList, setMaintenanceList] = useState([]);
  const [warrantyList, setWarrantyList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Zalo Draft Modal
  const [zaloOpen, setZaloOpen] = useState(false);
  const [zaloLoading, setZaloLoading] = useState(false);
  const [zaloError, setZaloError] = useState('');
  const [zaloDraft, setZaloDraft] = useState(null);

  const loadReminders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      if (activeTab === 'maintenance') {
        const res = await reportApi.getMaintenanceReminders(months);
        setMaintenanceList(Array.isArray(res) ? res : []);
      } else {
        const res = await reportApi.getExpiringWarranties(days);
        setWarrantyList(Array.isArray(res) ? res : []);
      }
    } catch (err) {
      setError(err?.message || 'Không thể tải danh sách chăm sóc khách hàng.');
    } finally {
      setLoading(false);
    }
  }, [activeTab, months, days]);

  useEffect(() => {
    loadReminders();
  }, [loadReminders]);

  const handleDraftZalo = async ({ type, customerName, applianceName, warrantyUuid }) => {
    setZaloOpen(true);
    setZaloLoading(true);
    setZaloError('');
    setZaloDraft(null);

    try {
      const res = await aiApi.zaloDraft({
        type,
        customerName: customerName || 'Quý khách',
        applianceName: applianceName || 'thiết bị điện lạnh',
        amount: null,
        warrantyLink: warrantyUuid ? `${window.location.origin}/warranty/${warrantyUuid}` : null,
      });
      setZaloDraft(res);
    } catch (err) {
      setZaloError(err?.message || 'Không thể soạn tin nhắn Zalo.');
    } finally {
      setZaloLoading(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Chăm sóc khách hàng"
        subtitle="Nhắc vệ sinh định kỳ, sắp hết bảo hành & soạn tin Zalo an toàn"
      />

      <main className="space-y-4 px-4 pt-4 sm:px-6 lg:px-0 lg:pt-6">
        {/* Tabs + Period Selector */}
        <div className="flex flex-col gap-3 rounded-2xl bg-white p-3.5 shadow-[0_4px_20px_rgba(15,41,66,0.05)] sm:flex-row sm:items-center sm:justify-between">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('maintenance')}
              className={`min-h-[44px] rounded-xl px-3.5 text-xs font-bold transition ${
                activeTab === 'maintenance'
                  ? 'bg-[#1E3A5F] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Nhắc vệ sinh định kỳ
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('warranty')}
              className={`min-h-[44px] rounded-xl px-3.5 text-xs font-bold transition ${
                activeTab === 'warranty'
                  ? 'bg-[#1E3A5F] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Sắp hết bảo hành
            </button>
          </div>

          {activeTab === 'maintenance' ? (
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-slate-600">Quá hạn:</span>
              <select
                value={months}
                onChange={(e) => setMonths(Number(e.target.value))}
                className="min-h-[40px] rounded-xl border border-slate-200 bg-[#F4F7FB] px-3 font-semibold text-slate-800"
              >
                <option value={3}>3 tháng</option>
                <option value={6}>6 tháng</option>
                <option value={12}>12 tháng</option>
              </select>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-slate-600">Trong vòng:</span>
              <select
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
                className="min-h-[40px] rounded-xl border border-slate-200 bg-[#F4F7FB] px-3 font-semibold text-slate-800"
              >
                <option value={7}>7 ngày tới</option>
                <option value={15}>15 ngày tới</option>
                <option value={30}>30 ngày tới</option>
              </select>
            </div>
          )}
        </div>

        {loading && <LoadingState message="Đang tải danh sách nhắc lịch..." />}

        {!loading && error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-center">
            <p className="text-xs font-medium text-rose-700">{error}</p>
            <button
              type="button"
              onClick={loadReminders}
              className="mt-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Thử lại
            </button>
          </div>
        )}

        {/* TAB 1: MAINTENANCE */}
        {!loading && !error && activeTab === 'maintenance' && (
          maintenanceList.length === 0 ? (
            <EmptyState
              icon={HeartHandshake}
              title={`Chưa có thiết bị nào quá ${months} tháng chưa vệ sinh`}
              description="Các thiết bị khách hàng đang trong chu kỳ bảo dưỡng ổn định."
            />
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {maintenanceList.map((item) => (
                <div
                  key={`${item.customerId}-${item.applianceId}`}
                  className="rounded-2xl bg-white p-4 shadow-[0_4px_20px_rgba(15,41,66,0.05)]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {item.customerName}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                        <Phone className="h-3.5 w-3.5 text-[#0D9488]" />
                        {item.customerPhone}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-700">
                      Quá {item.monthsSinceLastService} tháng
                    </span>
                  </div>

                  <p className="mt-2.5 rounded-xl bg-[#F4F7FB] px-3 py-2 text-xs text-slate-700">
                    Thiết bị: <strong>{item.applianceName}</strong>
                    {item.lastServiceDate ? ` · Lần gần nhất: ${formatDate(item.lastServiceDate)}` : ' · Chưa có phiếu vệ sinh'}
                  </p>

                  <button
                    type="button"
                    onClick={() =>
                      handleDraftZalo({
                        type: 'MAINTENANCE_REMINDER',
                        customerName: item.customerName,
                        applianceName: item.applianceName,
                      })
                    }
                    className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#0D9488] text-xs font-bold text-white hover:bg-[#0F766E]"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>Soạn tin Zalo nhắc vệ sinh</span>
                  </button>
                </div>
              ))}
            </div>
          )
        )}

        {/* TAB 2: EXPIRING WARRANTY */}
        {!loading && !error && activeTab === 'warranty' && (
          warrantyList.length === 0 ? (
            <EmptyState
              icon={ShieldAlert}
              title={`Không có phiếu nào sắp hết bảo hành trong ${days} ngày tới`}
              description="Các hạng mục bảo hành của khách hiện chưa đến hạn."
            />
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {warrantyList.map((item, idx) => (
                <div
                  key={`${item.orderId}-${idx}`}
                  className="rounded-2xl bg-white p-4 shadow-[0_4px_20px_rgba(15,41,66,0.05)]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {item.customerName}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                        <Phone className="h-3.5 w-3.5 text-[#0D9488]" />
                        {item.customerPhone}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700">
                      Còn {item.daysRemaining} ngày
                    </span>
                  </div>

                  <p className="mt-2.5 rounded-xl bg-[#F4F7FB] px-3 py-2 text-xs text-slate-700">
                    <strong>{item.materialName}</strong> ({item.applianceName || 'Thiết bị'}) · Hết hạn:{' '}
                    <strong>{formatDate(item.warrantyEndDate)}</strong>
                  </p>

                  <button
                    type="button"
                    onClick={() =>
                      handleDraftZalo({
                        type: 'WARRANTY_THANKS',
                        customerName: item.customerName,
                        applianceName: item.applianceName,
                        warrantyUuid: item.warrantyUuid,
                      })
                    }
                    className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#0D9488] text-xs font-bold text-white hover:bg-[#0F766E]"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>Soạn tin Zalo hỏi thăm bảo hành</span>
                  </button>
                </div>
              ))}
            </div>
          )
        )}
      </main>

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
