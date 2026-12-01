import { Link, useNavigate } from 'react-router-dom';
import styles from '../../styles/occasions.module.css';
import Icon from '../ui/Icon';
import PriorityBadge from '../ui/PriorityBadge';
import StatusBadge from '../ui/StatusBadge';
import { priorityColor } from '../../utils/priority';
import { formatDate, formatTime } from '../../utils/dateHelpers';

/**
 * PROPS flow DOWN: the parent hands over the `occasion` object and callbacks.
 * Events flow UP: clicking a button calls onDelete / onToggleStatus,
 * and the parent (which owns the state) decides what to do.
 */
export default function OccasionCard({ occasion, onDelete, onToggleStatus, compact = false }) {
  const navigate = useNavigate();
  const done = occasion.status === 'Completed';

  return (
    <article className={`${styles.card} ${done ? styles.done : ''} ${compact ? styles.compact : ''}`}>
      {/* inline style: stripe colour depends on the priority value */}
      <div className={styles.stripe} style={{ background: priorityColor(occasion.priority) }} />

      <div>
        <h3 className={styles.cardTitle}>
          <Link to={`/events/${occasion._id}`}>{occasion.title}</Link>
        </h3>
        <div className={styles.meta}>
          <span className={styles.metaItem}><Icon name="calendar" size={15} />{formatDate(occasion.date)}</span>
          <span className={styles.metaItem}><Icon name="clock" size={15} />{formatTime(occasion.startTime)} – {formatTime(occasion.endTime)}</span>
          {/* conditional rendering: only show location when it exists */}
          {occasion.location && <span className={styles.metaItem}><Icon name="pin" size={15} />{occasion.location}</span>}
        </div>
        {!compact && (
          <div className={styles.badges}>
            <PriorityBadge priority={occasion.priority} />
            <StatusBadge status={occasion.status} />
            {occasion.category && <span className={styles.metaItem}><Icon name="tag" size={14} />{occasion.category}</span>}
          </div>
        )}
      </div>

      {!compact && (
        <div className={styles.actions}>
          {onToggleStatus && (
            <button className="btn btnSmall" onClick={() => onToggleStatus(occasion)}>
              <Icon name={done ? 'undo' : 'check'} size={15} />
              {done ? 'Reopen' : 'Complete'}
            </button>
          )}
          <button className="btn btnSmall" onClick={() => navigate(`/events/edit/${occasion._id}`)}>
            <Icon name="edit" size={15} /> Edit
          </button>
          {onDelete && (
            <button className="btn btnSmall btnDanger" onClick={() => onDelete(occasion)}>
              <Icon name="trash" size={15} /> Delete
            </button>
          )}
        </div>
      )}
    </article>
  );
}
