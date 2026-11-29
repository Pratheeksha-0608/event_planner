import styles from '../../styles/ui.module.css';

export default function StatusBadge({ status }) {
  const tone = status === 'Completed' ? styles.statusCompleted : styles.statusPending;
  return <span className={`${styles.badge} ${tone}`}>{status}</span>;
}
