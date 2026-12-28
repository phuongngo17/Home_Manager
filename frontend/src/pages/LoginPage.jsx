import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CalendarCheck2,
  Eye,
  EyeOff,
  Fan,
  Loader2,
  Lock,
  PackageCheck,
  QrCode,
  ShieldCheck,
  Snowflake,
  User,
  Wind,
  Wrench,
  X,
} from 'lucide-react';
import { authApi } from '../api/authApi';
import { saveAuthSession } from '../api/axiosClient';

const DESKTOP_HIGHLIGHTS = [
  {
    icon: CalendarCheck2,
    title: 'Quản lý lịch hẹn & chống trùng ca',
    desc: 'Theo dõi vòng đời khảo sát, báo giá, thi công rõ ràng mỗi ngày.',
  },
  {
    icon: PackageCheck,
    title: 'Kho vật tư tự động trừ tồn & tính giá vốn',
    desc: 'Hỗ trợ số lẻ mét ống đồng, kg gas, cảnh báo tồn thấp kịp thời.',
  },
  {
    icon: QrCode,
    title: 'Hóa đơn công nợ & Bảo hành QR điện tử',
    desc: 'Khách quét mã QR xem hạn bảo hành mà vẫn che SĐT/địa chỉ an toàn.',
  },
];

export default function LoginPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [forgotNotice, setForgotNotice] = useState(false);

  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [warrantyUuid, setWarrantyUuid] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setForgotNotice(false);

    if (!username.trim() || !password) {
      setError('Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await authApi.login({
        username: username.trim(),
        password,
      });
      saveAuthSession(data.token, data.user);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err?.message || 'Tên đăng nhập hoặc mật khẩu không chính xác.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookupWarranty = (e) => {
    e.preventDefault();
    const cleaned = warrantyUuid.trim();
    if (!cleaned) return;
    setQrModalOpen(false);
    navigate(`/warranty/${encodeURIComponent(cleaned)}`);
  };

  return (
    <div className="flex min-h-[100dvh] w-full flex-col bg-white lg:grid lg:grid-cols-2 lg:bg-[#F4F7FB]">
      {/* Header Navy trên Mobile / Cột trái Split-Screen trên Desktop */}
      <header className="safe-top relative z-0 w-full overflow-hidden bg-gradient-to-br from-[#1E3A5F] via-[#133252] to-[#0B2942] text-center text-white lg:flex lg:flex-col lg:justify-center lg:text-left">
        <div className="relative px-4 pb-16 pt-12 sm:px-6 lg:mx-auto lg:w-full lg:max-w-lg lg:px-10 lg:py-16">
          {/* 3 Icon mờ trang trí nền */}
          <Snowflake
            aria-hidden="true"
            className="pointer-events-none absolute -left-3 top-5 h-20 w-20 rotate-12 text-white/[0.07] lg:h-28 lg:w-28"
          />
          <Wind
            aria-hidden="true"
            className="pointer-events-none absolute right-4 top-8 h-16 w-16 -rotate-12 text-white/[0.07] lg:h-24 lg:w-24"
          />
          <Fan
            aria-hidden="true"
            className="pointer-events-none absolute bottom-6 right-10 h-14 w-14 text-white/[0.06] lg:h-24 lg:w-24"
          />

          <div className="relative flex flex-col items-center lg:items-start">
            {/* Logo kính mờ + badge tròn cờ lê màu #0D9488 */}
            <div className="relative mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/15 shadow-lg backdrop-blur-md">
              <Snowflake className="h-8 w-8 text-teal-200" />
              <span className="absolute -bottom-1.5 -right-1.5 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#133252] bg-[#0D9488] text-white shadow">
                <Wrench className="h-3.5 w-3.5" />
              </span>
            </div>

            <h1 className="text-xl font-bold tracking-tight text-white lg:text-3xl">
              HVAC Home Manager
            </h1>
            <p className="mt-1 text-xs font-medium text-slate-200/90 lg:mt-2 lg:text-sm">
              Quản lý điện lạnh gia đình
            </p>

            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-wide text-teal-200 backdrop-blur-sm">
              <ShieldCheck className="h-3.5 w-3.5 text-[#0D9488]" />
              Hệ thống nội bộ • OWNER
            </span>

            {/* 3 lợi ích tóm tắt chỉ hiển thị trên Desktop (lg:) */}
            <div className="mt-10 hidden w-full space-y-4 lg:block">
              {DESKTOP_HIGHLIGHTS.map(({ icon: Icon, title, desc }) => (
                <div
                  key={title}
                  className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-sm"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0D9488]/25 text-teal-200">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-300">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Thẻ form trắng: Full-width sheet trên Mobile / Căn giữa gọn đẹp trên Desktop */}
      <main className="safe-bottom relative z-10 -mt-8 flex w-full flex-1 flex-col rounded-t-[28px] bg-white px-4 pb-6 pt-7 sm:px-6 lg:mt-0 lg:items-center lg:justify-center lg:rounded-none lg:bg-[#F4F7FB] lg:p-10">
        <div className="flex w-full flex-1 flex-col lg:max-w-md lg:flex-initial lg:rounded-3xl lg:bg-white lg:p-8 lg:shadow-[0_12px_40px_rgba(15,41,66,0.08)]">
          <div>
            <h2 className="text-lg font-bold text-slate-900 lg:text-xl">Chào mừng quay lại! 👋</h2>
            <p className="mt-1 text-xs text-slate-500 lg:text-sm">
              Đăng nhập để quản lý lịch hẹn, kho vật tư &amp; phiếu bảo hành
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-5">
            {error && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs font-medium text-rose-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {forgotNotice && (
              <div className="mb-4 rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2.5 text-xs text-sky-800">
                Hệ thống nội bộ gia đình không gửi email tự động. Vui lòng cập nhật mật khẩu trực tiếp trong cơ sở dữ liệu hoặc liên hệ quản trị viên gia đình.
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="username"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Tên đăng nhập
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="username"
                    type="text"
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Nhập tên đăng nhập (VD: owner)"
                    className="min-h-[48px] w-full rounded-xl border border-slate-200/80 bg-[#F4F7FB] pl-10 pr-4 text-base text-slate-900 outline-none transition focus:border-[#0D9488] focus:bg-white focus:ring-2 focus:ring-[#0D9488]/20 sm:text-sm"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Mật khẩu
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Nhập mật khẩu"
                    className="min-h-[48px] w-full rounded-xl border border-slate-200/80 bg-[#F4F7FB] pl-10 pr-12 text-base text-slate-900 outline-none transition focus:border-[#0D9488] focus:bg-white focus:ring-2 focus:ring-[#0D9488]/20 sm:text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    className="absolute right-1.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Hàng Ghi nhớ đăng nhập & Quên mật khẩu */}
            <div className="mt-3.5 flex items-center justify-between text-xs">
              <label className="inline-flex cursor-pointer items-center gap-2 text-slate-600">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-[#0D9488] accent-[#0D9488]"
                />
                <span>Ghi nhớ đăng nhập</span>
              </label>
              <button
                type="button"
                onClick={() => setForgotNotice((v) => !v)}
                className="font-semibold text-[#0D9488] hover:text-[#0F766E]"
              >
                Quên mật khẩu?
              </button>
            </div>

            {/* Nút Đăng nhập gradient Teal */}
            <button
              type="submit"
              disabled={submitting}
              className="mt-5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0D9488] to-[#0F766E] text-sm font-semibold text-white shadow-md shadow-teal-600/20 transition hover:brightness-105 active:scale-[0.99] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Đang đăng nhập...</span>
                </>
              ) : (
                <>
                  <span>Đăng nhập</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Divider Tiện ích nhanh */}
          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200/80" />
            <span className="text-[11px] font-medium text-slate-400">Tiện ích nhanh</span>
            <div className="h-px flex-1 bg-slate-200/80" />
          </div>

          {/* Nút Quét QR tra cứu bảo hành nền #F0FDFA */}
          <button
            type="button"
            onClick={() => setQrModalOpen(true)}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-[#0D9488]/25 bg-[#F0FDFA] text-sm font-semibold text-[#0F766E] transition hover:bg-teal-100/60 active:scale-[0.99]"
          >
            <QrCode className="h-4 w-4 text-[#0D9488]" />
            <span>Quét QR tra cứu bảo hành</span>
          </button>

          {/* Footer sát đáy */}
          <footer className="mt-auto pt-6 text-center text-[11px] font-medium text-slate-400">
            Phiên bản v2.1 • Bảo mật dữ liệu gia đình
          </footer>
        </div>
      </main>

      {/* Quick Warranty UUID Modal */}
      {qrModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-[2px] lg:items-center lg:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Tra cứu phiếu bảo hành bằng mã UUID"
          onClick={() => setQrModalOpen(false)}
        >
          <div
            className="safe-bottom w-full max-w-md rounded-t-3xl bg-white p-5 pb-7 shadow-2xl lg:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <QrCode className="h-5 w-5 text-[#0D9488]" />
                <h3 className="text-base font-bold text-slate-900">Tra cứu bảo hành QR</h3>
              </div>
              <button
                type="button"
                onClick={() => setQrModalOpen(false)}
                aria-label="Đóng"
                className="flex h-11 w-11 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Nhập hoặc dán mã UUID bảo hành từ tem QR dán trên máy (không cần đăng nhập).
            </p>
            <form onSubmit={handleLookupWarranty} className="mt-4 space-y-3">
              <input
                type="text"
                value={warrantyUuid}
                onChange={(e) => setWarrantyUuid(e.target.value)}
                placeholder="VD: 550e8400-e29b-41d4-a716-446655440000"
                className="min-h-[48px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-4 text-base text-slate-900 outline-none transition focus:border-[#0D9488] focus:bg-white focus:ring-2 focus:ring-[#0D9488]/20 sm:text-sm"
              />
              <button
                type="submit"
                disabled={!warrantyUuid.trim()}
                className="min-h-[48px] w-full rounded-xl bg-gradient-to-r from-[#0D9488] to-[#0F766E] text-sm font-semibold text-white shadow-md shadow-teal-600/20 transition hover:brightness-105 disabled:opacity-50"
              >
                Xem phiếu bảo hành
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
