import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { XIcon } from 'lucide-react';
import { twMerge } from 'tailwind-merge';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  width?: string;
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  width = 'max-w-lg'
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open ?
      <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-6 sm:p-10">
          <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
          className="fixed inset-0 bg-ink/35"
          onClick={onClose} />
        
          <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          initial={{ opacity: 0, scale: 0.97, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98, y: 4 }}
          transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
          className={twMerge(
            'relative z-10 w-full rounded-xl border border-line bg-surface shadow-pop',
            width
          )}>
          
            <header className="flex items-start justify-between gap-6 border-b border-line px-5 py-4">
              <div>
                <h2 className="text-sm font-semibold tracking-[-0.01em] text-ink">{title}</h2>
                {description ?
              <p className="mt-1 text-xs text-ink-muted">{description}</p> :
              null}
              </div>
              <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="-mr-1 -mt-1 rounded p-1 text-ink-subtle transition-colors duration-150 ease-swift hover:bg-line/60 hover:text-ink">
              
                <XIcon className="h-4 w-4" />
              </button>
            </header>
            <div className="px-5 py-4">{children}</div>
            {footer ?
          <footer className="flex items-center justify-end gap-2 border-t border-line bg-raised px-5 py-3">
                {footer}
              </footer> :
          null}
          </motion.div>
        </div> :
      null}
    </AnimatePresence>);

}

export function Drawer({
  open,
  onClose,
  title,
  description,
  children,
  footer
}: Omit<ModalProps, 'width'>) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open ?
      <div className="fixed inset-0 z-50">
          <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
          className="absolute inset-0 bg-ink/35"
          onClick={onClose} />
        
          <motion.aside
          role="dialog"
          aria-modal="true"
          aria-label={title}
          initial={{ x: 32, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 24, opacity: 0 }}
          transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
          className="absolute right-0 top-0 flex h-full w-full max-w-2xl flex-col border-l border-line bg-surface shadow-pop">
          
            <header className="flex items-start justify-between gap-6 border-b border-line px-5 py-4">
              <div>
                <h2 className="text-sm font-semibold tracking-[-0.01em] text-ink">{title}</h2>
                {description ?
              <p className="mt-1 text-xs text-ink-muted">{description}</p> :
              null}
              </div>
              <button
              type="button"
              onClick={onClose}
              aria-label="Close panel"
              className="-mr-1 -mt-1 rounded p-1 text-ink-subtle transition-colors duration-150 ease-swift hover:bg-line/60 hover:text-ink">
              
                <XIcon className="h-4 w-4" />
              </button>
            </header>
            <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
            {footer ?
          <footer className="flex items-center justify-end gap-2 border-t border-line bg-raised px-5 py-3">
                {footer}
              </footer> :
          null}
          </motion.aside>
        </div> :
      null}
    </AnimatePresence>);

}