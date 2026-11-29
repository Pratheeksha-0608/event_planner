import styles from '../../styles/ui.module.css';
import Icon from './Icon';

// `children` = optional action buttons passed by the parent
export default function EmptyState({ icon = 'inbox', title, message, tone = 'neutral', children }) {
  return (
    <div className={styles.empty}>
      <div className={`${styles.emptyArt} ${tone === 'error' ? styles.emptyArtError : ''}`}>
        <Icon name={icon} size={36} />
      </div>
      <h3>{title}</h3>
      {message && <p>{message}</p>}
      {children && <div className={styles.emptyActions}>{children}</div>}
    </div>
  );
}
