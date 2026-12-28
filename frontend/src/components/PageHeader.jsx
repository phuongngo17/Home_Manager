import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function PageHeader({ title, subtitle, backTo = '/', rightAction = null }) {
  const navigate = useNavigate();

  return (
    <header className="safe-top rounded-b-[28px] bg-gradient-to-br from-[#1E3A5F] to-[#0F2942] text-white shadow-sm lg:rounded-3xl">
      <div className="flex items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-7 lg:py-5">
        <div className="flex min-w-0 items-center gap-3">
          {backTo && (
            <button
              type="button"
              onClick={() => (backTo === -1 ? navigate(-1) : navigate(backTo))}
              aria-label="Quay lại"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/12 text-white transition hover:bg-white/20 lg:hidden"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          )}
          <div className="min-w-0">
            <h1 className="truncate text-base font-bold leading-snug lg:text-xl">{title}</h1>
            {subtitle && (
              <p className="truncate text-[11px] text-slate-300 lg:text-xs">{subtitle}</p>
            )}
          </div>
        </div>
        {rightAction && <div className="shrink-0">{rightAction}</div>}
      </div>
    </header>
  );
}
