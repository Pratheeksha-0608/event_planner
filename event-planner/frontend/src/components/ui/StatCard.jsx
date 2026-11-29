import styles from '../../styles/ui.module.css';
import Icon from './Icon';

// `color` is an inline style value (dynamic), the rest of the look comes from the CSS Module
export default function StatCard({ label, value, icon, color = 'var(--accent)', soft = 'var(--accent-soft)' }) {
  return (
    <div className={styles.stat}>
      <div className={styles.statIcon} style={{ color, background: soft }}>
        <Icon name={icon} size={20} />
      </div>
      <div>
        <div className={styles.statValue}>{value}</div>
        <div className={styles.statLabel}>{label}</div>
      </div>
    </div>
  );
}
