import styles from '../../styles/ui.module.css';
import useOccasions from '../../hooks/useOccasions';
import Icon from './Icon';

export default function ToastHost() {
  const { toasts, dismissToast } = useOccasions();
  if (toasts.length === 0) return null;

  return (
    <div className={styles.toasts} role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`${styles.toast} ${toast.type === 'error' ? styles.toastError : styles.toastSuccess}`}>
          <Icon name={toast.type === 'error' ? 'alert' : 'check'} size={18} />
          <span>{toast.message}</span>
          <button className={styles.toastClose} onClick={() => dismissToast(toast.id)} aria-label="Dismiss message">
            <Icon name="x" size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
