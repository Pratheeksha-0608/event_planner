import { useNavigate } from 'react-router-dom';
import useOccasions from '../hooks/useOccasions';
import PageHeader from '../components/ui/PageHeader';
import LoadState from '../components/ui/LoadState';
import EmptyState from '../components/ui/EmptyState';
import OccasionList from '../components/occasions/OccasionList';

export default function DonePage() {
  const { occasions, changeStatus } = useOccasions();
  const navigate = useNavigate();
  const completed = occasions.filter((o) => o.status === 'Completed');

  return (
    <>
      <PageHeader title="Completed events" subtitle="Finished events stay in the database. Reopen one to move it back to pending." />
      <LoadState>
        {completed.length === 0 ? (
          <EmptyState icon="check" title="Nothing completed yet" message="Mark an event as completed and it will be kept here.">
            <button className="btn" onClick={() => navigate('/events')}>Go to all events</button>
          </EmptyState>
        ) : (
          <OccasionList
            occasions={completed}
            onToggleStatus={(o) => changeStatus(o._id, 'Pending')}
          />
        )}
      </LoadState>
    </>
  );
}
