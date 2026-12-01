import { useContext } from 'react';
import { OccasionContext } from '../context/OccasionProvider';

// Custom hook: any component can read the shared events with one line
export default function useOccasions() {
  const ctx = useContext(OccasionContext);
  if (!ctx) throw new Error('useOccasions must be used inside <OccasionProvider>');
  return ctx;
}
