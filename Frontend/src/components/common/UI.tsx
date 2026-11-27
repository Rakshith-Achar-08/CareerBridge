interface PageHeaderProps {
  label?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function PageHeader({ label, title, description, action }: PageHeaderProps) {
  return (
    <div className="flex items-start justify-between gap-6 mb-8 pb-6 border-b border-[#E4E4E7]">
      <div>
        {label && (
          <div className="font-mono text-[10px] font-semibold tracking-widest text-[#52525B] uppercase mb-2">
            {label}
          </div>
        )}
        <h1 className="text-2xl font-bold text-[#111111] tracking-tight">{title}</h1>
        {description && (
          <p className="mt-1.5 text-sm text-[#52525B] leading-relaxed">{description}</p>
        )}
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: string | number;
  sub?: string;
}

export function StatCard({ label, value, sub }: StatCardProps) {
  return (
    <div className="bg-white border border-[#E4E4E7] rounded p-4">
      <div className="font-mono text-[9px] font-medium tracking-wider text-[#52525B] uppercase mb-2">{label}</div>
      <div className="text-2xl font-bold text-[#111111] tracking-tight">{value}</div>
      {sub && <div className="mt-1 font-mono text-[9px] text-[#52525B]">{sub}</div>}
    </div>
  );
}

export function EmptyState({ message, sub }: { message: string; sub?: string }) {
  return (
    <div className="py-16 text-center border border-[#E4E4E7] rounded bg-[#F4F4F5]">
      <div className="text-sm font-semibold text-[#111111]">{message}</div>
      {sub && <div className="mt-1 text-xs text-[#52525B]">{sub}</div>}
    </div>
  );
}

export function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="w-5 h-5 border-2 border-[#111111] border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  danger?: boolean;
}

export function ConfirmDialog({ open, title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', onConfirm, onCancel, danger }: ConfirmDialogProps) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onCancel} style={{ background: 'rgba(17,17,17,0.6)' }}>
      <div className="bg-white border border-[#111111] rounded w-full max-w-sm" onClick={e => e.stopPropagation()}>
        <div className="bg-[#111111] text-white px-5 py-3.5">
          <div className="font-mono text-[11px] font-bold tracking-widest uppercase">{title}</div>
        </div>
        <div className="p-5">
          <p className="text-sm text-[#52525B] leading-relaxed mb-5">{message}</p>
          <div className="flex gap-3 justify-end">
            <button onClick={onCancel} className="px-4 py-2 border border-[#D4D4D8] text-sm font-semibold rounded hover:border-[#111111] transition-colors">
              {cancelLabel}
            </button>
            <button
              onClick={onConfirm}
              className={`px-4 py-2 text-sm font-semibold rounded transition-colors ${
                danger
                  ? 'bg-red-600 text-white hover:bg-red-700 border border-red-600'
                  : 'bg-[#111111] text-white hover:bg-[#27272A] border border-[#111111]'
              }`}
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Toast({ message, type = 'success', onClose }: { message: string; type?: 'success' | 'error'; onClose: () => void }) {
  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm">
      <div className={`flex items-start gap-3 p-4 border rounded shadow-lg ${type === 'error' ? 'bg-white border-red-400 text-red-700' : 'bg-[#111111] text-white border-[#111111]'}`}>
        <span className="text-sm leading-relaxed flex-1">{message}</span>
        <button onClick={onClose} className="text-current opacity-60 hover:opacity-100 mt-0.5">✕</button>
      </div>
    </div>
  );
}
