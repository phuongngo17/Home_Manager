import { useState } from 'react';
import { Check, Copy, Sparkles, X } from 'lucide-react';
import LoadingState from './LoadingState';
import StatusBadge from './StatusBadge';

export default function ZaloDraftModal({ isOpen, onClose, loading, error, draft }) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = async () => {
    if (!draft?.draftMessage) return;
    try {
      await navigator.clipboard.writeText(draft.draftMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-[2px] lg:items-center lg:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Bản nháp tin nhắn Zalo"
      onClick={onClose}
    >
      <div
        className="safe-bottom w-full max-w-lg rounded-t-3xl bg-white p-5 pb-7 shadow-2xl lg:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-[#0D9488]">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Bản nháp tin nhắn Zalo</h3>
              {draft?.mode && (
                <div className="mt-0.5">
                  <StatusBadge
                    status={draft.mode}
                    labelOverride={draft.mode === 'AI' ? 'Soạn bởi AI' : 'Mẫu dự phòng'}
                  />
                </div>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="flex h-11 w-11 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4">
          {loading && <LoadingState message="Đang soạn tin nhắn Zalo..." />}

          {!loading && error && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          {!loading && !error && draft && (
            <>
              <textarea
                readOnly
                rows={6}
                value={draft.draftMessage || ''}
                className="w-full rounded-2xl border border-slate-200 bg-[#F4F7FB] p-3.5 text-base leading-relaxed text-slate-800 outline-none sm:text-sm"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="mt-3 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#0D9488] to-[#0F766E] text-sm font-semibold text-white shadow-md shadow-teal-600/20 transition hover:brightness-105"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                <span>{copied ? 'Đã sao chép tin nhắn!' : 'Copy tin nhắn gửi Zalo'}</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
