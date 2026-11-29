import styles from '../../styles/occasions.module.css';

// Fully controlled: all four values and their setters are props from the parent
export default function FilterPanel({ priority, onPriority, status, onStatus, sortBy, onSort, hasActiveFilters, onClear }) {
  return (
    <div className={styles.filters}>
      <label className={styles.filterField}>
        Priority
        <select className={styles.select} value={priority} onChange={(e) => onPriority(e.target.value)}>
          <option value="All">All priorities</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
      </label>
      <label className={styles.filterField}>
        Status
        <select className={styles.select} value={status} onChange={(e) => onStatus(e.target.value)}>
          <option value="All">All statuses</option>
          <option value="Pending">Pending</option>
          <option value="Completed">Completed</option>
        </select>
      </label>
      <label className={styles.filterField}>
        Sort by
        <select className={styles.select} value={sortBy} onChange={(e) => onSort(e.target.value)}>
          <option value="priority">Priority (automatic)</option>
          <option value="dateAsc">Date, soonest first</option>
          <option value="dateDesc">Date, latest first</option>
        </select>
      </label>
      {hasActiveFilters && (
        <button className="btn btnSmall" onClick={onClear}>Clear filters</button>
      )}
    </div>
  );
}
