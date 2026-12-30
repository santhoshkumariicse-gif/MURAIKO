import { AnimatePresence, motion } from 'framer-motion';
import { Undo2, X } from 'lucide-react';
import type { LanguageMode } from '@shared/types';
import { translate } from '@/i18n/translations';
import type { ActiveToast } from '@/stores/appStore';

interface UndoToastProps {
  toast: ActiveToast | null;
  language: LanguageMode;
  onUndo: () => void;
  onDismiss: () => void;
}

export function UndoToast({ toast, language, onUndo, onDismiss }: UndoToastProps) {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-16 md:bottom-5 z-50 flex justify-center px-4"
    >
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="pointer-events-auto flex items-center gap-3 rounded-full px-4 py-2 text-[12.5px] font-medium shadow-lg"
            style={{
              backgroundColor: 'var(--bg-card-elevated)',
              border: '1px solid var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            <span className="max-w-[260px] truncate">
              {translate(language, toast.messageKey, toast.messageParams)}
            </span>

            {toast.undoToken && (
              <button
                type="button"
                onClick={onUndo}
                className="flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold cursor-pointer transition-colors"
                style={{
                  backgroundColor: 'var(--accent-primary-soft)',
                  color: 'var(--accent-primary)',
                }}
              >
                <Undo2 className="h-3 w-3" />
                <span>{translate(language, 'toast.undo')}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onDismiss}
              aria-label={translate(language, 'modal.close')}
              className="rounded-full p-0.5 opacity-60 hover:opacity-100 cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
