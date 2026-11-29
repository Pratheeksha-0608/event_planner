import { Link } from 'react-router-dom';
import useOccasions from '../hooks/useOccasions';
import styles from '../styles/pages.module.css';
import PageHeader from '../components/ui/PageHeader';
import LoadState from '../components/ui/LoadState';
import PriorityBadge from '../components/ui/PriorityBadge';
import { PRIORITIES } from '../utils/sortOccasions';
import { formatDate, formatTime } from '../utils/dateHelpers';

export default function PrioritiesPage() {
  const { occasions, changePriority } = useOccasions();
  const pending = occasions.filter((o) => o.status === 'Pending');

  return (
    <>
      <PageHeader title="Priority management" subtitle="Move a pending event to another priority. The board re-orders itself." />
      <LoadState skeletons={3}>
        <div className={styles.board}>
          {PRIORITIES.map((priority) => {
            // `pending` is already sorted, so each column is in date order too
            const column = pending.filter((o) => o.priority === priority);
            return (
              <section className={styles.column} key={priority}>
                <div className={styles.columnHead}>
                  <h2><PriorityBadge priority={priority} /></h2>
                  <span className={styles.count}>{column.length}</span>
                </div>
                <div className={styles.stack}>
                  {column.length === 0 && <p className={styles.columnEmpty}>No {priority.toLowerCase()} priority events.</p>}
                  {column.map((o) => (
                    <div className={styles.moveCard} key={o._id}>
                      <Link to={`/events/${o._id}`} className={styles.moveTitle}>{o.title}</Link>
                      <span className={styles.moveMeta}>{formatDate(o.date)} · {formatTime(o.startTime)}</span>
                      <div className={styles.moveActions}>
                        {PRIORITIES.filter((p) => p !== priority).map((p) => (
                          <button key={p} className="btn btnSmall" onClick={() => changePriority(o._id, p)}>Move to {p}</button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </LoadState>
    </>
  );
}
