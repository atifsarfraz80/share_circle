import { useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';

export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'primary', // 'primary' | 'danger'
  busy = false,
  onConfirm,
  onCancel,
}) {
  const reduced = useReducedMotion();
  const cancelRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    cancelRef.current?.focus();

    function handleKeyDown(e) {
      if (e.key === 'Escape' && !busy) {
        onCancel();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, busy, onCancel]);

  const Icon = tone === 'danger' ? AlertTriangle : CheckCircle2;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="sc-modal-backdrop"
          role="presentation"
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduced ? undefined : { opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={(e) => {
            if (e.target === e.currentTarget && !busy) onCancel();
          }}
        >
          <motion.div
            className="sc-modal"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="sc-confirm-title"
            aria-describedby="sc-confirm-desc"
            initial={reduced ? false : { opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="sc-modal__head">
              <div
                className={`sc-modal__icon ${tone === 'danger' ? 'sc-modal__icon--danger' : 'sc-modal__icon--primary'}`}
                aria-hidden="true"
              >
                <Icon />
              </div>
              <div>
                <h2 id="sc-confirm-title" className="sc-modal__title">
                  {title}
                </h2>
                <p id="sc-confirm-desc" className="sc-modal__desc">
                  {description}
                </p>
              </div>
            </div>

            <div className="sc-modal__actions">
              <button
                ref={cancelRef}
                type="button"
                className="sc-btn sc-btn--secondary"
                disabled={busy}
                onClick={onCancel}
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                className={`sc-btn ${tone === 'danger' ? 'sc-btn--danger-solid' : 'sc-btn--primary'}`}
                disabled={busy}
                onClick={onConfirm}
              >
                {busy && <span className="sc-spinner" aria-hidden="true" />}
                <span>{busy ? 'Working...' : confirmLabel}</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
