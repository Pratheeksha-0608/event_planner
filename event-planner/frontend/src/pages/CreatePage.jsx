import { useLocation, useNavigate } from 'react-router-dom';
import useOccasions from '../hooks/useOccasions';
import PageHeader from '../components/ui/PageHeader';
import OccasionForm, { emptyForm } from '../components/occasions/OccasionForm';

export default function CreatePage() {
  const { addOccasion } = useOccasions();
  const navigate = useNavigate();
  const location = useLocation();

  // The dashboard's quick-add box sends its text here through router state
  const initialValues = { ...emptyForm(), title: location.state?.title || '' };

  const handleSubmit = async (values) => {
    const created = await addOccasion(values);
    navigate(`/events/${created._id}`); // programmatic redirect after success
  };

  return (
    <>
      <PageHeader title="Add event" subtitle="Pick a priority and the event slots into the right place automatically." />
      <OccasionForm initialValues={initialValues} onSubmit={handleSubmit} onCancel={() => navigate('/events')} submitLabel="Create event" />
    </>
  );
}
