import { useCallback, useEffect, useState } from 'react';
import { BookOpen, Search, Wrench } from 'lucide-react';
import { reportApi } from '../api/reportApi';
import PageHeader from '../components/PageHeader';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';

const BRANDS = ['', 'Daikin', 'Panasonic', 'LG', 'Casper'];

export default function ErrorCodesPage() {
  const [brand, setBrand] = useState('');
  const [keyword, setKeyword] = useState('');
  const [codes, setCodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadCodes = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (brand) params.brand = brand;
      if (keyword.trim()) params.keyword = keyword.trim();
      const res = await reportApi.searchErrorCodes(params);
      setCodes(Array.isArray(res) ? res : []);
    } catch (err) {
      setError(err?.message || 'Không thể tải danh sách mã lỗi.');
    } finally {
      setLoading(false);
    }
  }, [brand, keyword]);

  useEffect(() => {
    const t = setTimeout(loadCodes, 200);
    return () => clearTimeout(t);
  }, [loadCodes]);

  return (
    <div>
      <PageHeader
        title="Tra cứu mã lỗi điều hòa"
        subtitle="Dữ liệu tĩnh trong MySQL — tra nhanh không phụ thuộc AI"
      />

      <main className="space-y-4 px-4 pt-4 sm:px-6 lg:px-0 lg:pt-6">
        <div className="space-y-3 rounded-2xl bg-white p-4 shadow-[0_4px_20px_rgba(15,41,66,0.05)]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Nhập mã lỗi (VD: U4, H11, CH05, E3) hoặc triệu chứng..."
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] pl-10 pr-4 text-base text-slate-900 outline-none focus:border-[#0D9488] focus:bg-white sm:text-sm"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto pb-0.5">
            {BRANDS.map((b) => (
              <button
                key={b || 'all'}
                type="button"
                onClick={() => setBrand(b)}
                className={`min-h-[40px] shrink-0 rounded-xl px-4 text-xs font-semibold transition ${
                  brand === b
                    ? 'bg-[#1E3A5F] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {b || 'Tất cả hãng'}
              </button>
            ))}
          </div>
        </div>

        {loading && <LoadingState message="Đang tra cứu mã lỗi..." />}

        {!loading && error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-center">
            <p className="text-xs font-medium text-rose-700">{error}</p>
          </div>
        )}

        {!loading && !error && codes.length === 0 && (
          <EmptyState
            icon={BookOpen}
            title="Không tìm thấy mã lỗi phù hợp"
            description="Thử nhập mã lỗi ngắn hơn hoặc chọn 'Tất cả hãng'."
          />
        )}

        {!loading && !error && codes.length > 0 && (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {codes.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-white p-4 shadow-[0_4px_20px_rgba(15,41,66,0.05)]"
              >
                <div className="flex items-center gap-2.5">
                  <span className="rounded-xl bg-[#1E3A5F] px-3 py-1 font-mono text-sm font-bold text-white">
                    {item.code}
                  </span>
                  <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-[#0F766E]">
                    {item.brand}
                  </span>
                </div>

                <p className="mt-2.5 text-sm font-bold text-slate-900">{item.symptom}</p>

                {item.cause && (
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    <strong className="text-slate-800">Nguyên nhân:</strong> {item.cause}
                  </p>
                )}

                {item.checkGuide && (
                  <div className="mt-2.5 flex items-start gap-2 rounded-xl bg-[#F0FDFA] p-3 text-xs leading-relaxed text-[#0F766E]">
                    <Wrench className="mt-0.5 h-4 w-4 shrink-0 text-[#0D9488]" />
                    <span>
                      <strong>Hướng kiểm tra:</strong> {item.checkGuide}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
