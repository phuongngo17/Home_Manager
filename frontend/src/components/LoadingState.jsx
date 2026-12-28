import { Loader2 } from 'lucide-react';

export default function LoadingState({ message = 'Đang tải dữ liệu...' }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-2.5 py-10 text-center"
    >
      <Loader2 className="h-7 w-7 animate-spin text-[#0D9488]" />
      <p className="text-sm font-medium text-slate-500">{message}</p>
    </div>
  );
}
