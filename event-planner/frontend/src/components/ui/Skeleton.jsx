import { Fragment } from 'react';
import styles from '../../styles/ui.module.css';

// Placeholder cards shown while the first fetch is running (loading state)
export default function Skeleton({ count = 3 }) {
  return (
    <div style={{ display: 'grid', gap: 14 }} aria-busy="true" aria-label="Loading events">
      {Array.from({ length: count }, (_, i) => (
        <Fragment key={i}>
          <div className={styles.skeletonCard}>
            <div className={styles.skeleton} style={{ height: 16, width: '40%' }} />
            <div className={styles.skeleton} style={{ height: 12, width: '75%' }} />
            <div className={styles.skeleton} style={{ height: 12, width: '55%' }} />
          </div>
        </Fragment>
      ))}
    </div>
  );
}
