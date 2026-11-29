import { useMemo, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styles from '../styles/pages.module.css';
import useOccasions from '../hooks/useOccasions';
import LoadState from '../components/ui/LoadState';
import StatCard from '../components/ui/StatCard';
import PriorityChart from '../components/ui/PriorityChart';
import EmptyState from '../components/ui/EmptyState';
import Icon from '../components/ui/Icon';
import OccasionList from '../components/occasions/OccasionList';
import { formatLongToday, greeting, isUpcoming } from '../utils/dateHelpers';

export default function OverviewPage() {
  const { occasions } = useOccasions();
  const navigate = useNavigate();
  const quickTitleRef = useRef(null); // UNCONTROLLED input: the DOM keeps the text, we read it on submit

  // Statistics are DERIVED from the events fetched from MongoDB. They are never stored separately.
  const stats = useMemo(() => {
    const pending = occasions.filter((o) => o.status === 'Pending');
    const countOf = (p) => pending.filter((o) => o.priority === p).length;
    return {
      total: occasions.length,
      completed: occasions.length - pending.length,
      upcoming: occasions.filter(isUpcoming),
      priorityCounts: { High: countOf('High'), Medium: countOf('Medium'), Low: countOf('Low') },
    };
  }, [occasions]);

  const recent = useMemo(
    () => [...occasions].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 4),
    [occasions]
  );

  const handleQuickAdd = (e) => {
    e.preventDefault();
    const title = quickTitleRef.current.value.trim(); // read straight from the DOM node
    // Pass the title to the form page through router state (read there with useLocation)
    navigate('/events/new', { state: { title } });
  };

  return (
    <>
      <section className={styles.welcome}>
        <div>
          <h1>{greeting()}, planner</h1>
          <p>{formatLongToday()}</p>
        </div>
        <form className={styles.quickAdd} onSubmit={handleQuickAdd}>
          <input ref={quickTitleRef} className={styles.quickInput} defaultValue="" placeholder="Quick add: event title" aria-label="Quick add event title" />
          <button type="submit" className="btn btnPrimary"><Icon name="plus" size={16} /> Add event</button>
        </form>
      </section>

      <LoadState skeletons={4}>
        {occasions.length === 0 ? (
          <EmptyState icon="calendar" title="No events yet" message="Create your first event. It is saved to MongoDB and sorted by priority automatically.">
            <Link className="btn btnPrimary" to="/events/new">Create an event</Link>
          </EmptyState>
        ) : (
          <>
            <section className={styles.statsGrid}>
              <StatCard label="Total events" value={stats.total} icon="list" />
              <StatCard label="High priority (pending)" value={stats.priorityCounts.High} icon="flag" color="var(--high)" soft="var(--high-soft)" />
              <StatCard label="Upcoming" value={stats.upcoming.length} icon="clock" color="var(--medium)" soft="var(--medium-soft)" />
              <StatCard label="Completed" value={stats.completed} icon="check" color="var(--low)" soft="var(--low-soft)" />
            </section>

            <div className={styles.twoCol}>
              <div>
                <section className={styles.panel}>
                  <div className={styles.panelHead}>
                    <h2>Upcoming events</h2>
                    <Link className={styles.linkAction} to="/events">View all</Link>
                  </div>
                  {stats.upcoming.length === 0 ? (
                    <p className={styles.mutedText}>Nothing upcoming. Add an event or reopen a completed one.</p>
                  ) : (
                    <OccasionList occasions={stats.upcoming.slice(0, 4)} compact />
                  )}
                </section>

                <section className={styles.panel}>
                  <div className={styles.panelHead}><h2>Recently added</h2></div>
                  <OccasionList occasions={recent} compact />
                </section>
              </div>

              <aside>
                <section className={styles.panel}>
                  <div className={styles.panelHead}>
                    <h2>Pending events by priority</h2>
                    <Link className={styles.linkAction} to="/priorities">Manage</Link>
                  </div>
                  <PriorityChart counts={stats.priorityCounts} />
                </section>
              </aside>
            </div>
          </>
        )}
      </LoadState>
    </>
  );
}
