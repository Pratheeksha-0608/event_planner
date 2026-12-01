import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useOccasions from '../hooks/useOccasions';
import styles from '../styles/pages.module.css';
import PageHeader from '../components/ui/PageHeader';
import LoadState from '../components/ui/LoadState';
import CalendarView from '../components/calendar/CalendarView';
import OccasionList from '../components/occasions/OccasionList';
import { formatDate, toDayKey } from '../utils/dateHelpers';

export default function CalendarPage() {
  const { occasions } = useOccasions();
  const navigate = useNavigate();
  const [selectedDay, setSelectedDay] = useState(null); // "YYYY-MM-DD" chosen via "+n more"

  const dayEvents = selectedDay ? occasions.filter((o) => toDayKey(o.date) === selectedDay) : [];

  return (
    <>
      <PageHeader title="Calendar" subtitle="Click an event to open its details. Colours show priority." />
      <LoadState skeletons={2}>
        <CalendarView occasions={occasions} onOpenEvent={(id) => navigate(`/events/${id}`)} onSelectDay={setSelectedDay} />

        {selectedDay && (
          <section className={styles.panel} style={{ marginTop: 18 }}>
            <div className={styles.panelHead}>
              <h2>{formatDate(selectedDay)}</h2>
              <button className="btn btnSmall" onClick={() => setSelectedDay(null)}>Close</button>
            </div>
            <OccasionList occasions={dayEvents} compact />
          </section>
        )}
      </LoadState>
    </>
  );
}
