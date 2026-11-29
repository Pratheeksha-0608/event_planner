import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import useOccasions from '../hooks/useOccasions';
import styles from '../styles/pages.module.css';
import LoadState from '../components/ui/LoadState';
import EmptyState from '../components/ui/EmptyState';
import Icon from '../components/ui/Icon';
import PriorityBadge from '../components/ui/PriorityBadge';
import StatusBadge from '../components/ui/StatusBadge';
import ConfirmationModal from '../components/ui/ConfirmationModal';
import { priorityColor } from '../utils/priority';
import { formatDate, formatTime } from '../utils/dateHelpers';

function Fact({ icon, label, children }) {
  return (
    <div className={styles.fact}>
      <div className={styles.factIcon}><Icon name={icon} size={18} /></div>
      <div>
        <div className={styles.factLabel}>{label}</div>
        <div className={styles.factValue}>{children}</div>
      </div>
    </div>
  );
}

export default function OccasionDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { occasions, removeOccasion, changeStatus } = useOccasions();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const occasion = occasions.find((o) => o._id === id);
  const done = occasion?.status === 'Completed';

  const handleDelete = async () => {
    setDeleting(true);
    const removed = await removeOccasion(id);
    setDeleting(false);
    if (removed) navigate('/events'); // redirect after delete
    else setConfirmOpen(false);
  };

  return (
    <>
      <Link to="/events" className={styles.backLink}><Icon name="arrowLeft" size={16} /> All events</Link>

      <LoadState skeletons={1}>
        {!occasion ? (
          <EmptyState icon="search" title="Event not found" message="This event does not exist or was deleted.">
            <button className="btn btnPrimary" onClick={() => navigate('/events')}>Back to events</button>
          </EmptyState>
        ) : (
          <article className={styles.detail}>
            <div className={styles.detailBar} style={{ background: priorityColor(occasion.priority) }} />
            <div className={styles.detailBody}>
              <h1 className={styles.detailTitle}>{occasion.title}</h1>
              <div className={styles.detailBadges}>
                <PriorityBadge priority={occasion.priority} />
                <StatusBadge status={occasion.status} />
              </div>

              {occasion.description
                ? <p className={styles.detailDesc}>{occasion.description}</p>
                : <p className={styles.detailDesc}>No description added.</p>}

              <div className={styles.facts}>
                <Fact icon="calendar" label="Date">{formatDate(occasion.date)}</Fact>
                <Fact icon="clock" label="Time">{formatTime(occasion.startTime)} – {formatTime(occasion.endTime)}</Fact>
                <Fact icon="tag" label="Category">{occasion.category || 'General'}</Fact>
                <Fact icon="pin" label="Location">{occasion.location || 'Not specified'}</Fact>
              </div>

              <div className={styles.detailActions}>
                <button className="btn btnPrimary" onClick={() => navigate(`/events/edit/${occasion._id}`)}>
                  <Icon name="edit" size={16} /> Edit event
                </button>
                <button className="btn" onClick={() => changeStatus(occasion._id, done ? 'Pending' : 'Completed')}>
                  <Icon name={done ? 'undo' : 'check'} size={16} /> {done ? 'Move back to pending' : 'Mark completed'}
                </button>
                <button className="btn btnDanger" onClick={() => setConfirmOpen(true)}>
                  <Icon name="trash" size={16} /> Delete event
                </button>
              </div>
            </div>
          </article>
        )}
      </LoadState>

      <ConfirmationModal
        open={confirmOpen}
        title="Delete this event?"
        message={occasion ? `"${occasion.title}" will be permanently removed from the database.` : ''}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => !deleting && setConfirmOpen(false)}
      />
    </>
  );
}
