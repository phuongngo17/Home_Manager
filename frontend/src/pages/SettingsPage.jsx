import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, ShieldCheck, Sparkles, User } from 'lucide-react';
import { authApi } from '../api/authApi';
import { aiApi } from '../api/aiApi';
import { clearAuthSession } from '../api/axiosClient';
import PageHeader from '../components/PageHeader';
import LoadingState from '../components/LoadingState';

export default function SettingsPage() {
  const navigate = useNavigate();
  const [me, setMe] = useState(null);
  const [aiUsage, setAiUsage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [meRes, aiRes] = await Promise.all([authApi.me(), aiApi.getUsageToday()]);
      setMe(meRes);
      setAiUsage(aiRes);
    } catch (err) {
      setError(err?.message || 'Không thể tải thông tin cài đặt.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const handleLogout = () => {
    clearAuthSession();
    navigate('/login', { replace: true });
  };

  const usedPct =
    aiUsage && aiUsage.dailyQuota > 0
      ? Math.min(100, Math.round((aiUsage.usedToday / aiUsage.dailyQuota) * 100))
      : 0;

  return (
    <div>
      <PageHeader
        title="Cài đặt hệ thống"
        subtitle="Thông tin tài khoản OWNER & hạn mức Trợ lý AI hôm nay"
      />

      <main className="mx-auto max-w-2xl space-y-4 px-4 pt-4 sm:px-6 lg:px-0 lg:pt-6">
        {loading && <LoadingState message="Đang tải thông tin tài khoản..." />}

        {!loading && error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-center">
            <p className="text-xs font-medium text-rose-700">{error}</p>
            <button
              type="button"
              onClick={loadSettings}
              className="mt-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Thử lại
            </button>
          </div>
        )}

        {!loading && !error && (
          <>
            {/* Account Card */}
            <section className="rounded-3xl bg-white p-5 shadow-[0_4px_20px_rgba(15,41,66,0.05)]">
              <div className="flex items-center gap-3.5">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1E3A5F] text-white">
                  <User className="h-7 w-7" />
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-base font-bold text-slate-900">
                    {me?.fullName || 'Chủ tiệm'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Tài khoản: <strong className="text-slate-700">@{me?.username}</strong> · Shop ID:{' '}
                    {me?.shopId}
                  </p>
                  <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#0F766E]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Vai trò: {me?.role || 'OWNER'}
                  </span>
                </div>
              </div>
            </section>

            {/* AI Usage Today Card */}
            <section className="rounded-3xl bg-white p-5 shadow-[0_4px_20px_rgba(15,41,66,0.05)]">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-[#0D9488]">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Trạng thái Trợ lý AI hôm nay</h3>
                    <p className="text-xs text-slate-500">
                      OCR tem máy &amp; Soạn tin Zalo (tự fallback khi hết lượt)
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-600">
                    Đã dùng: {aiUsage?.usedToday ?? 0} / {aiUsage?.dailyQuota ?? 0} lượt
                  </span>
                  <span className="text-[#0D9488]">
                    Còn lại: {aiUsage?.remaining ?? 0} lượt
                  </span>
                </div>
                <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all ${
                      usedPct >= 90 ? 'bg-rose-500' : 'bg-[#0D9488]'
                    }`}
                    style={{ width: `${usedPct}%` }}
                  />
                </div>
              </div>
            </section>

            {/* Logout */}
            <button
              type="button"
              onClick={handleLogout}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 text-sm font-bold text-rose-700 transition hover:bg-rose-100"
            >
              <LogOut className="h-4 w-4" />
              <span>Đăng xuất khỏi thiết bị</span>
            </button>
          </>
        )}
      </main>
    </div>
  );
}
