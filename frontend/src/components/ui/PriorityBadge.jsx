import styles from '../../styles/ui.module.css';
import { priorityStyle } from '../../utils/priority';

// PROPS: the parent passes `priority`; this component only displays it.
// INLINE STYLE: the colour depends on the value, so it is set with style={...}.
export default function PriorityBadge({ priority }) {
  return (
    <span className={styles.badge} style={priorityStyle(priority)}>
      <span className={styles.dot} />
      {priority}
    </span>
  );
}
