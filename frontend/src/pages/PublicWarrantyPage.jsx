import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  MapPin,
  Phone,
  ShieldCheck,
  Snowflake,
  User,
  Wrench,
} from 'lucide-react';
import { publicWarrantyApi } from '../api/publicWarrantyApi';
import { formatVnd, formatNumber } from '../utils/formatCurrency';
import { formatDate, formatDateTime } from '../utils/formatDate';
import LoadingState from '../components/LoadingState';
import StatusBadge from '../components/StatusBadge';

export default function PublicWarrantyPage() {
  const { uuid } = useParams();
  const [warranty, setWarranty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const fetchWarranty = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await publicWarrantyApi.lookupByUuid(uuid);
        if (active) setWarranty(res);
      } catch (err) {
        if (active) {
          setError(err?.message || 'Không tìm thấy phiếu bảo hành tương ứng với mã QR này.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    if (uuid) {
      fetchWarranty();
    }
    return () => {
      active = false;
    };
  }, [uuid]);

  return (
    <div className="min-h-[100dvh] pb-8">
      {/* Header */}
      <header className="safe-top rounded-b-[28px] bg-gradient-to-br from-[#1E3A5F] to-[#0F2942] text-white lg:rounded-3xl">
        <div className="px-4 pb-7 pt-6 sm:px-6">
        <div className="flex items-center justify-between">
          <Link
            to="/login"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-white/12 px-3 text-xs font-semibold text-white hover:bg-white/20"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Trang đăng nhập
          </Link>
          <span className="inline-flex items-center gap-1 rounded-full bg-teal-400/20 px-2.5 py-1 text-[11px] font-semibold text-teal-200">
            <ShieldCheck className="h-3.5 w-3.5" />
            Phiếu điện tử
          </span>
        </div>

        <div className="mt-4">
          <h1 className="text-lg font-bold">Tra cứu Bảo hành Điện lạnh</h1>
          <p className="mt-0.5 text-xs text-slate-300">
            {warranty?.shopName || 'Điện lạnh Gia đình'}
            {warranty?.shopPhone ? ` · Hotline: ${warranty.shopPhone}` : ''}
          </p>
        </div>
        </div>
      </header>

      <main className="px-4 pt-4 sm:px-6">
        {loading && <LoadingState message="Đang tra cứu thông tin bảo hành..." />}

        {!loading && error && (
          <div className="rounded-3xl bg-white p-6 text-center shadow-[0_4px_20px_rgba(15,41,66,0.06)]">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h2 className="text-sm font-bold text-slate-900">Không tìm thấy phiếu bảo hành</h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">{error}</p>
            <Link
              to="/login"
              className="mt-4 inline-flex rounded-xl bg-[#1E3A5F] px-4 py-2 text-xs font-semibold text-white"
            >
              Quay lại
            </Link>
          </div>
        )}

        {!loading && !error && warranty && (
          <div className="space-y-4">
            {/* Customer (Masked) */}
            <section className="rounded-3xl bg-white p-4 shadow-[0_4px_20px_rgba(15,41,66,0.06)]">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900">Thông tin khách hàng</h2>
                <StatusBadge status={warranty.status} />
              </div>

              <div className="mt-3 space-y-2 text-xs text-slate-600">
                <p className="flex items-center gap-2">
                  <User className="h-4 w-4 text-[#0D9488]" />
                  <span className="font-semibold text-slate-900">{warranty.customerName || '—'}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-[#0D9488]" />
                  <span>{warranty.maskedPhone || '—'}</span>
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500">
                    Đã che bảo mật
                  </span>
                </p>
                <p className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0D9488]" />
                  <span>{warranty.maskedAddress || '—'}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[#0D9488]" />
                  <span>
                    Ngày hoàn tất: {formatDateTime(warranty.completedAt || warranty.createdAt)}
                  </span>
                </p>
              </div>
            </section>

            {/* Appliance */}
            {warranty.appliance && (
              <section className="rounded-3xl bg-white p-4 shadow-[0_4px_20px_rgba(15,41,66,0.06)]">
                <div className="flex items-center gap-2">
                  <Snowflake className="h-4 w-4 text-[#0D9488]" />
                  <h2 className="text-sm font-bold text-slate-900">Thiết bị được bảo hành</h2>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-xl bg-slate-50 p-2.5">
                    <p className="text-[11px] text-slate-400">Loại / Hãng</p>
                    <p className="mt-0.5 font-semibold text-slate-800">
                      {[warranty.appliance.type, warranty.appliance.brand].filter(Boolean).join(' · ') || '—'}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-2.5">
                    <p className="text-[11px] text-slate-400">Model</p>
                    <p className="mt-0.5 font-semibold text-slate-800">
                      {warranty.appliance.model || '—'}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-2.5">
                    <p className="text-[11px] text-slate-400">Công suất / Gas</p>
                    <p className="mt-0.5 font-semibold text-slate-800">
                      {[warranty.appliance.btu, warranty.appliance.gasType].filter(Boolean).join(' · ') || '—'}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-2.5">
                    <p className="text-[11px] text-slate-400">Vị trí lắp</p>
                    <p className="mt-0.5 font-semibold text-slate-800">
                      {warranty.appliance.location || '—'}
                    </p>
                  </div>
                </div>
              </section>
            )}

            {/* Repair Items & Warranty Terms */}
            <section className="rounded-3xl bg-white p-4 shadow-[0_4px_20px_rgba(15,41,66,0.06)]">
              <div className="flex items-center gap-2">
                <Wrench className="h-4 w-4 text-[#0D9488]" />
                <h2 className="text-sm font-bold text-slate-900">Hạng mục &amp; Hạn bảo hành</h2>
              </div>

              {warranty.items?.length > 0 ? (
                <div className="mt-3 space-y-2.5">
                  {warranty.items.map((item, idx) => (
                    <div
                      key={`${item.materialName}-${idx}`}
                      className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{item.materialName}</p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            Số lượng: {formatNumber(item.qty)} {item.unit || ''}
                          </p>
                        </div>
                        {item.warrantyMonths > 0 ? (
                          <StatusBadge
                            status={item.isUnderWarranty ? 'UNDER_WARRANTY' : 'EXPIRED'}
                          />
                        ) : (
                          <span className="text-[11px] font-medium text-slate-400">Không BH</span>
                        )}
                      </div>
                      {item.warrantyMonths > 0 && (
                        <p className="mt-2 text-xs font-medium text-[#0D9488]">
                          Bảo hành {item.warrantyMonths} tháng · Hết hạn: {formatDate(item.warrantyEndDate)}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-xs text-slate-500">
                  Phiếu dịch vụ không kèm vật tư thay thế.
                </p>
              )}

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-xs font-medium text-slate-500">Tổng giá trị phiếu</span>
                <span className="text-base font-bold text-[#1E3A5F]">
                  {formatVnd(warranty.totalAmount)}
                </span>
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
