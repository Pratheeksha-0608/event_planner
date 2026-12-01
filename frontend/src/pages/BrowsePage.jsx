import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useOccasions from '../hooks/useOccasions';
import useOccasionFilters from '../hooks/useOccasionFilters';
import PageHeader from '../components/ui/PageHeader';
import LoadState from '../components/ui/LoadState';
import EmptyState from '../components/ui/EmptyState';
import Icon from '../components/ui/Icon';
import ConfirmationModal from '../components/ui/ConfirmationModal';
import SearchBar from '../components/occasions/SearchBar';
import FilterPanel from '../components/occasions/FilterPanel';
import OccasionList from '../components/occasions/OccasionList';
import styles from '../styles/occasions.module.css';

export default function BrowsePage() {
  const { occasions, removeOccasion, changeStatus, prefs } = useOccasions();
  const navigate = useNavigate();
  const filters = useOccasionFilters(occasions, prefs.defaultSort);

  // Modal state: which event is pending deletion (null = modal closed)
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const confirmDelete = async () => {
    setDeleting(true);
    await removeOccasion(toDelete._id);
    setDeleting(false);
    setToDelete(null);
  };

  const toggleStatus = (occasion) =>
    changeStatus(occasion._id, occasion.status === 'Completed' ? 'Pending' : 'Completed');

  return (
    <>
      <PageHeader title="All events" subtitle="High priority first, then the nearest date and start time.">
        <button className="btn btnPrimary" onClick={() => navigate('/events/new')}>
          <Icon name="plus" size={16} /> Add event
        </button>
      </PageHeader>

      <LoadState>
        {occasions.length === 0 ? (
          <EmptyState icon="calendar" title="No events yet" message="Add an event and it will appear here, already in order.">
            <button className="btn btnPrimary" onClick={() => navigate('/events/new')}>Create an event</button>
          </EmptyState>
        ) : (
          <>
            <div className={styles.toolbar}>
              <SearchBar value={filters.search} onChange={filters.setSearch} />
              <FilterPanel
                priority={filters.priority} onPriority={filters.setPriority}
                status={filters.status} onStatus={filters.setStatus}
                sortBy={filters.sortBy} onSort={filters.setSortBy}
                hasActiveFilters={filters.hasActiveFilters} onClear={filters.clearFilters}
              />
            </div>

            <p className={styles.resultCount}>Showing {filters.visible.length} of {occasions.length} events</p>

            {filters.visible.length === 0 ? (
              <EmptyState icon="search" title="No events match" message="Try a different search or clear the filters.">
                <button className="btn" onClick={filters.clearFilters}>Clear filters</button>
              </EmptyState>
            ) : (
              <OccasionList occasions={filters.visible} onDelete={setToDelete} onToggleStatus={toggleStatus} />
            )}
          </>
        )}
      </LoadState>

      <ConfirmationModal
        open={Boolean(toDelete)}
        title="Delete this event?"
        message={toDelete ? `"${toDelete.title}" will be permanently removed from the database.` : ''}
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => !deleting && setToDelete(null)}
      />
    </>
  );
}
