import { useNavigate, useParams } from 'react-router-dom';
import useOccasions from '../hooks/useOccasions';
import PageHeader from '../components/ui/PageHeader';
import LoadState from '../components/ui/LoadState';
import EmptyState from '../components/ui/EmptyState';
import OccasionForm from '../components/occasions/OccasionForm';
import { toDayKey } from '../utils/dateHelpers';

export default function EditPage() {
  const { id } = useParams(); // useParams reads :id from /events/edit/:id
  const { occasions, updateOccasion } = useOccasions();
  const navigate = useNavigate();

  const occasion = occasions.find((o) => o._id === id);

  const handleSubmit = async (values) => {
    await updateOccasion(id, values);
    navigate(`/events/${id}`);
  };

  return (
    <>
      <PageHeader title="Edit event" subtitle="Changing priority or date re-orders the list automatically." />
      <LoadState skeletons={1}>
        {!occasion ? (
          <EmptyState icon="search" title="Event not found" message="It may have been deleted.">
            <button className="btn btnPrimary" onClick={() => navigate('/events')}>Back to events</button>
          </EmptyState>
        ) : (
          // `key` makes React build a fresh form if the user opens a different event
          <OccasionForm
            key={occasion._id}
            initialValues={{ ...occasion, date: toDayKey(occasion.date), description: occasion.description || '', location: occasion.location || '' }}
            onSubmit={handleSubmit}
            onCancel={() => navigate(`/events/${id}`)}
            submitLabel="Save changes"
          />
        )}
      </LoadState>
    </>
  );
}
