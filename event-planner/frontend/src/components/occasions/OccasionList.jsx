import { Fragment } from 'react';
import styles from '../../styles/occasions.module.css';
import OccasionCard from './OccasionCard';

// Renders one <OccasionCard> per event. `key` lets React update only what changed
// when the list is re-ordered (Virtual DOM diffing).
export default function OccasionList({ occasions, onDelete, onToggleStatus, compact }) {
  return (
    <div className={styles.list}>
      {occasions.map((occasion) => (
        <Fragment key={occasion._id}>
          <OccasionCard occasion={occasion} onDelete={onDelete} onToggleStatus={onToggleStatus} compact={compact} />
        </Fragment>
      ))}
    </div>
  );
}
