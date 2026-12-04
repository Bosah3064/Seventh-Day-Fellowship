import type * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
  XCircle,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';

export const BrandLogo: React.FC<{
  logoUrl: string;
  churchName?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}> = ({ logoUrl, churchName = 'Seventh Day Fellowship', size = 'md', className = '' }) => {
  const resolvedUrl =
    logoUrl && logoUrl.startsWith('/assets/')
      ? `${import.meta.env.BASE_URL}${logoUrl.slice(1)}`
      : logoUrl;
  const sizeClass =
    size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-14 w-14' : 'h-10 w-10';
  return (
    <img
      src={resolvedUrl}
      alt={`${churchName} official logo`}
      className={`${sizeClass} rounded-xl object-contain bg-white p-0.5 ring-1 ring-[#C5CEDB] shrink-0 shadow-xs ${className}`}
    />
  );
};

export const StatusBadge: React.FC<{
  status: 'draft' | 'final' | 'approved';
}> = ({ status }) => {
  const styles = {
    draft: 'bg-[#EAF3FF] text-[#0754C8] border-[#C5CEDB]',
    final: 'bg-[#0754C8] text-white border-[#0754C8]',
    approved: 'bg-[#F4C542]/20 text-[#071B57] border-[#F4C542]',
  }[status];

  const label = status === 'draft' ? 'Draft' : status === 'final' ? 'Final' : 'Approved';

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles}`}
    >
      {label}
    </span>
  );
};

export const SampleBadge: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span
    className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-[#EAF3FF] text-[#0754C8] border border-[#C5CEDB] ${className}`}
  >
    Sample Data
  </span>
);

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = usePortal();

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      <AnimatePresence>
        {toasts.map((t) => {
          const Icon =
            t.type === 'success'
              ? CheckCircle2
              : t.type === 'error'
              ? XCircle
              : t.type === 'warning'
              ? AlertTriangle
              : Info;
          const border =
            t.type === 'success'
              ? 'border-emerald-300 bg-white'
              : t.type === 'error'
              ? 'border-rose-300 bg-white'
              : t.type === 'warning'
              ? 'border-[#F4C542] bg-white'
              : 'border-[#0754C8]/40 bg-white';
          const iconColor =
            t.type === 'success'
              ? 'text-emerald-600'
              : t.type === 'error'
              ? 'text-rose-600'
              : t.type === 'warning'
              ? 'text-amber-500'
              : 'text-[#0754C8]';

          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl border shadow-lg ${border}`}
            >
              <Icon className={`w-5 h-5 mt-0.5 shrink-0 ${iconColor}`} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#06133D]">{t.title}</p>
                {t.description && (
                  <p className="text-xs text-slate-600 mt-0.5 break-words">{t.description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                className="text-slate-400 hover:text-[#06133D] p-0.5 rounded"
                aria-label="Dismiss notification"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};

export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="bg-white border border-[#C5CEDB] rounded-2xl p-10 text-center flex flex-col items-center justify-center shadow-xs">
    <div className="w-14 h-14 rounded-2xl bg-[#EAF3FF] text-[#0754C8] flex items-center justify-center mb-4 border border-[#C5CEDB]/70">
      {icon}
    </div>
    <h3 className="text-base font-bold text-[#06133D]">{title}</h3>
    <p className="text-sm text-slate-600 max-w-md mt-1.5">{description}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const ConfirmModal: React.FC<{
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}> = ({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  destructive = false,
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-[#06133D]/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-[#C5CEDB] shadow-2xl max-w-md w-full p-6">
        <h3 className="text-lg font-bold text-[#06133D]">{title}</h3>
        <p className="text-sm text-slate-600 mt-2">{message}</p>
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2 text-sm font-semibold text-white rounded-xl transition ${
              destructive
                ? 'bg-rose-600 hover:bg-rose-700'
                : 'bg-[#0754C8] hover:bg-[#071B57]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
