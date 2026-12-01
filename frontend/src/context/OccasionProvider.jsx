import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import * as api from '../services/occasionApi';
import { sortOccasions } from '../utils/sortOccasions';
import useAuth from '../hooks/useAuth';

export const OccasionContext = createContext(null);

const PREFS_KEY = 'event-planner-prefs'; // UI preferences only. Events live in MongoDB.
const DEFAULT_PREFS = { theme: 'light', defaultSort: 'priority' };

const readPrefs = () => {
  try {
    return { ...DEFAULT_PREFS, ...JSON.parse(localStorage.getItem(PREFS_KEY) || '{}') };
  } catch {
    return DEFAULT_PREFS;
  }
};

/**
 * LIFTING STATE UP (Unit III):
 * The events array lives here, in one common ancestor. Dashboard, list, calendar,
 * priorities and statistics all read the same array, so they never disagree.
 * Children change it only through the functions exposed below.
 */
export default function OccasionProvider({ children }) {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [occasions, setOccasions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toasts, setToasts] = useState([]);
  const [prefs, setPrefs] = useState(readPrefs);

  // useEffect #1: fetch from the backend once, when the app mounts
  const loadOccasions = useCallback(async () => {
    if (!isAuthenticated) {
      setOccasions([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      setOccasions(sortOccasions(await api.fetchOccasions()));
    } catch (err) {
      setError(api.getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!authLoading) loadOccasions();
  }, [authLoading, loadOccasions]);

  // useEffect #2: keep <html data-theme> and saved preferences in sync with state
  useEffect(() => {
    document.documentElement.dataset.theme = prefs.theme;
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch {
      /* storage blocked: preferences just won't persist */
    }
  }, [prefs]);

  // ---- toasts (success / error feedback) ----
  const dismissToast = useCallback((id) => setToasts((all) => all.filter((t) => t.id !== id)), []);
  const notify = useCallback(
    (message, type = 'success') => {
      const id = `${Date.now()}-${Math.random()}`;
      setToasts((all) => [...all, { id, message, type }]);
      setTimeout(() => dismissToast(id), 4000);
    },
    [dismissToast]
  );

  // ---- CRUD ----
  // add/update THROW on failure so the form can show field-level errors.
  // Re-sorting after each change is what keeps the list in priority order.
  const addOccasion = async (payload) => {
    const created = await api.createOccasion(payload);
    setOccasions((all) => sortOccasions([...all, created]));
    notify('Event created');
    return created;
  };

  const updateOccasion = async (id, payload, successMessage = 'Event updated') => {
    const updated = await api.updateOccasion(id, payload);
    setOccasions((all) => sortOccasions(all.map((o) => (o._id === id ? updated : o))));
    notify(successMessage);
    return updated;
  };

  // The quick actions below handle their own errors and return true/false
  const removeOccasion = async (id) => {
    try {
      await api.deleteOccasion(id);
      setOccasions((all) => all.filter((o) => o._id !== id));
      notify('Event deleted');
      return true;
    } catch (err) {
      notify(api.getErrorMessage(err), 'error');
      return false;
    }
  };

  const quickUpdate = async (id, changes, successMessage) => {
    try {
      await updateOccasion(id, changes, successMessage);
      return true;
    } catch (err) {
      notify(api.getErrorMessage(err), 'error');
      return false;
    }
  };

  const changePriority = (id, priority) =>
    quickUpdate(id, { priority }, `Priority changed to ${priority}`);

  const changeStatus = (id, status) =>
    quickUpdate(id, { status }, status === 'Completed' ? 'Marked as completed' : 'Moved back to pending');

  const updatePrefs = (changes) => setPrefs((current) => ({ ...current, ...changes }));

  const value = useMemo(
    () => ({
      occasions, loading, error, loadOccasions,
      addOccasion, updateOccasion, removeOccasion, changePriority, changeStatus,
      toasts, notify, dismissToast, prefs, updatePrefs,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [occasions, loading, error, toasts, prefs]
  );

  return <OccasionContext.Provider value={value}>{children}</OccasionContext.Provider>;
}
