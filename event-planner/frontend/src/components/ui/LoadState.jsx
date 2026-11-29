import useOccasions from '../../hooks/useOccasions';
import Skeleton from './Skeleton';
import EmptyState from './EmptyState';

/**
 * CONDITIONAL RENDERING in one place:
 * loading -> skeletons, error -> message with retry, otherwise -> the page content.
 */
export default function LoadState({ children, skeletons = 3 }) {
  const { loading, error, loadOccasions } = useOccasions();

  if (loading) return <Skeleton count={skeletons} />;
  if (error) {
    return (
      <EmptyState icon="alert" tone="error" title="Events could not be loaded" message={error}>
        <button className="btn btnPrimary" onClick={loadOccasions}>Try again</button>
      </EmptyState>
    );
  }
  return <>{children}</>;
}
