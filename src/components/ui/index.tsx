import { X, AlertTriangle, Loader2 } from 'lucide-react';
import { cn } from '@/utils';

// Modal
interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  className?: string;
}

export function Modal({ open, onClose, title, children, className }: ModalProps) {
  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={cn('modal-content', className)}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-slate-200">{title}</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

// Skeleton
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('shimmer rounded-xl', className)} />;
}

// Empty State
interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-2xl bg-navy-800 border border-white/5 flex items-center justify-center mb-4 text-slate-500">
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-slate-300 mb-2">{title}</h3>
      {description && <p className="text-sm text-slate-500 mb-6 max-w-xs">{description}</p>}
      {action}
    </div>
  );
}

// Confirm Dialog
interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  loading?: boolean;
  variant?: 'danger' | 'warning';
}

export function ConfirmDialog({ open, onClose, onConfirm, title, description, loading, variant = 'danger' }: ConfirmDialogProps) {
  if (!open) return null;
  return (
    <div className="modal-overlay">
      <div className="modal-content max-w-sm">
        <div className="flex items-center gap-4 mb-4">
          <div className={cn(
            'w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0',
            variant === 'danger' ? 'bg-red-500/10' : 'bg-amber-500/10'
          )}>
            <AlertTriangle className={cn('w-6 h-6', variant === 'danger' ? 'text-red-400' : 'text-amber-400')} />
          </div>
          <div>
            <h3 className="font-bold text-slate-200">{title}</h3>
            <p className="text-sm text-slate-400 mt-1">{description}</p>
          </div>
        </div>
        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="btn-secondary flex-1">إلغاء</button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={cn(
              'flex-1 px-4 py-3 rounded-xl font-semibold transition-all flex items-center justify-center gap-2',
              variant === 'danger'
                ? 'bg-red-500 hover:bg-red-600 text-white'
                : 'bg-amber-500 hover:bg-amber-600 text-white'
            )}
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            تأكيد
          </button>
        </div>
      </div>
    </div>
  );
}

// Pagination
interface PaginationProps {
  page: number;
  total: number;
  limit: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ page, total, limit, onPageChange }: PaginationProps) {
  const totalPages = Math.ceil(total / limit);
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-center gap-2 mt-6">
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
        className="px-3 py-2 rounded-lg bg-navy-800 border border-white/10 text-slate-400 hover:text-slate-200 disabled:opacity-30 transition-colors text-sm"
      >
        السابق
      </button>
      {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map((p) => (
        <button
          key={p}
          onClick={() => onPageChange(p)}
          className={cn(
            'w-9 h-9 rounded-lg text-sm font-medium transition-colors',
            p === page
              ? 'bg-gold-500 text-navy-950'
              : 'bg-navy-800 border border-white/10 text-slate-400 hover:text-slate-200'
          )}
        >
          {p}
        </button>
      ))}
      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page === totalPages}
        className="px-3 py-2 rounded-lg bg-navy-800 border border-white/10 text-slate-400 hover:text-slate-200 disabled:opacity-30 transition-colors text-sm"
      >
        التالي
      </button>
    </div>
  );
}

// Badge Status
export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    active: 'badge-active',
    Active: 'badge-active',
    blocked: 'badge-blocked',
    Block: 'badge-blocked',
    success: 'badge-active',
    pending: 'bg-amber-500/10 text-amber-400 border border-amber-500/20 px-3 py-1 rounded-full text-xs font-medium',
    failed: 'badge-blocked',
  };
  const labels: Record<string, string> = {
    active: 'نشط', Active: 'نشط',
    blocked: 'محظور', Block: 'محظور',
    success: 'ناجح', pending: 'معلق', failed: 'فاشل',
  };
  return <span className={map[status] || 'badge-active'}>{labels[status] || status}</span>;
}

// Loader
export function Loader() {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="w-10 h-10 border-2 border-gold-500/20 border-t-gold-500 rounded-full animate-spin" />
    </div>
  );
}

// Page Header
export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">{title}</h1>
        {subtitle && <p className="text-slate-500 mt-1 text-sm">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
