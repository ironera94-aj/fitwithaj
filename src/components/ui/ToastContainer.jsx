import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

const ACCENT_BAR = {
  success: 'bg-emerald-500 dark:bg-[#C6FF3D]',
  error: 'bg-rose-500',
  info: 'bg-orange-500 dark:bg-[#FF6B2C]',
};

const ICONS = {
  success: (
    <CheckCircle2
      className="h-5 w-5 shrink-0 text-emerald-500 dark:text-[#C6FF3D]"
      strokeWidth={1.5}
    />
  ),
  error: <AlertCircle className="h-5 w-5 shrink-0 text-rose-500" strokeWidth={1.5} />,
  info: (
    <Info
      className="h-5 w-5 shrink-0 text-orange-500 dark:text-[#FF6B2C]"
      strokeWidth={1.5}
    />
  ),
};

export function ToastContainer() {
  const { toasts, removeToast } = useToast();

  return (
    <div className="no-print pointer-events-none fixed top-4 right-4 z-[60] flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, x: 48, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 48, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 px-4 py-3.5 shadow-xl backdrop-blur-xl dark:border-white/15 dark:bg-[#14141C]/95 dark:shadow-black/60"
          >
            <div className="flex items-center gap-3">
              {ICONS[toast.type] || ICONS.info}
              <p className="flex-1 text-sm font-medium text-slate-900 dark:text-slate-100">
                {toast.message}
              </p>
              {toast.action && (
                <button
                  type="button"
                  onClick={() => {
                    toast.action.onClick();
                    removeToast(toast.id);
                  }}
                  className="shrink-0 rounded-lg bg-[#C6FF3D] px-2.5 py-1 text-xs font-bold text-black transition-transform hover:scale-105"
                >
                  {toast.action.label}
                </button>
              )}
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="rounded-lg p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-white/10 dark:hover:text-white"
                aria-label="Dismiss notification"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
            <motion.div
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{
                duration: (toast.duration || 3500) / 1000,
                ease: 'linear',
              }}
              className={`absolute right-0 bottom-0 left-0 h-0.5 origin-left ${
                ACCENT_BAR[toast.type] || ACCENT_BAR.info
              }`}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
