import styles from '../../styles/ui.module.css';
import { PRIORITIES } from '../../utils/sortOccasions';
import { priorityColor } from '../../utils/priority';

// Pure CSS bar chart: bar width = this priority's share of all events
export default function PriorityChart({ counts }) {
  const max = Math.max(1, ...PRIORITIES.map((p) => counts[p] || 0));
  return (
    <div role="img" aria-label="Number of events per priority">
      {PRIORITIES.map((priority) => (
        <div className={styles.chartRow} key={priority}>
          <span className={styles.chartLabel}>{priority}</span>
          <div className={styles.track}>
            <div
              className={styles.bar}
              style={{ width: `${((counts[priority] || 0) / max) * 100}%`, background: priorityColor(priority) }}
            />
          </div>
          <span className={styles.chartCount}>{counts[priority] || 0}</span>
        </div>
      ))}
    </div>
  );
}
