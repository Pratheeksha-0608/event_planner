import { useMemo, useState } from 'react';
import { compareByDate, sortOccasions } from '../utils/sortOccasions';

/**
 * Holds the search text, the two filters and the sort choice (all useState),
 * and returns the visible list derived from them.
 * No useEffect needed: the visible list is DERIVED data, so useMemo is enough.
 */
export default function useOccasionFilters(occasions, initialSort = 'priority') {
  const [search, setSearch] = useState('');
  const [priority, setPriority] = useState('All');
  const [status, setStatus] = useState('All');
  const [sortBy, setSortBy] = useState(initialSort);

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    const filtered = occasions.filter((o) => {
      const matchesText =
        !term ||
        [o.title, o.description, o.category, o.location].some((field) =>
          String(field || '').toLowerCase().includes(term)
        );
      return matchesText && (priority === 'All' || o.priority === priority) && (status === 'All' || o.status === status);
    });

    if (sortBy === 'dateAsc') return [...filtered].sort(compareByDate);
    if (sortBy === 'dateDesc') return [...filtered].sort((a, b) => compareByDate(b, a));
    return sortOccasions(filtered); // 'priority' = automatic ordering
  }, [occasions, search, priority, status, sortBy]);

  const hasActiveFilters = search.trim() !== '' || priority !== 'All' || status !== 'All';
  const clearFilters = () => {
    setSearch('');
    setPriority('All');
    setStatus('All');
  };

  return {
    visible, hasActiveFilters, clearFilters,
    search, setSearch, priority, setPriority, status, setStatus, sortBy, setSortBy,
  };
}
