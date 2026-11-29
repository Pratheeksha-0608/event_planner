import { useEffect } from 'react';
import styles from '../../styles/ui.module.css';
import Icon from './Icon';

// Rendered only while `open` is true (conditional rendering). Escape also cancels.
export default function ConfirmationModal({ open, title, message, confirmLabel = 'Delete', busy = false, onConfirm, onCancel }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onCancel();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey); // cleanup avoids leaks
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div className={styles.overlay} onClick={onCancel} role="presentation">
      <div className={styles.modal} role="dialog" aria-modal="true" aria-labelledby="confirm-title" onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalIcon}><Icon name="trash" size={22} /></div>
        <h2 id="confirm-title">{title}</h2>
        <p>{message}</p>
        <div className={styles.modalActions}>
          <button className="btn" onClick={onCancel} disabled={busy}>Cancel</button>
          <button className="btn btnDangerSolid" onClick={onConfirm} disabled={busy}>
            {busy ? 'Deleting…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
