import { Inbox } from 'lucide-react';

export default function EmptyState({
  icon: Icon = Inbox,
  title = 'Chưa có dữ liệu',
  description = '',
  action = null,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl bg-white px-5 py-8 text-center shadow-[0_4px_20px_rgba(15,41,66,0.05)]">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
        <Icon className="h-6 w-6" />
      </div>
      <p className="text-sm font-semibold text-slate-800">{title}</p>
      {description && <p className="mt-1 text-xs leading-relaxed text-slate-500">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
