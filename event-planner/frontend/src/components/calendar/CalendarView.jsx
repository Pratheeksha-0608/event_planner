import { useMemo, useState } from 'react';
import styles from '../../styles/calendar.module.css';
import Icon from '../ui/Icon';
import { priorityStyle, priorityColor } from '../../utils/priority';
import { dateKeyOf, todayKey, toDayKey } from '../../utils/dateHelpers';
import { PRIORITIES } from '../../utils/sortOccasions';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MAX_CHIPS = 3;

/**
 * Month grid. `occasions` arrive already sorted, so inside each day the
 * High events are listed first. Parent receives clicks via the two callbacks.
 */
export default function CalendarView({ occasions, onOpenEvent, onSelectDay }) {
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  // Group events by their "YYYY-MM-DD" key once per data change
  const byDay = useMemo(() => {
    const map = {};
    occasions.forEach((o) => {
      const key = toDayKey(o.date);
      (map[key] = map[key] || []).push(o);
    });
    return map;
  }, [occasions]);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const leading = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const totalCells = Math.ceil((leading + daysInMonth) / 7) * 7;
  const today = todayKey();

  const cells = Array.from({ length: totalCells }, (_, i) => new Date(year, month, 1 - leading + i));
  const goMonth = (delta) => setCursor(new Date(year, month + delta, 1));

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <span className={styles.month}>{cursor.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</span>
        <button className="btn btnSmall" onClick={() => setCursor(new Date(new Date().getFullYear(), new Date().getMonth(), 1))}>Today</button>
        <button className="btn btnSmall" onClick={() => goMonth(-1)} aria-label="Previous month"><Icon name="left" size={16} /></button>
        <button className="btn btnSmall" onClick={() => goMonth(1)} aria-label="Next month"><Icon name="right" size={16} /></button>
      </div>

      <div className={styles.weekdays}>
        {WEEKDAYS.map((d) => <div key={d} className={styles.weekday}>{d}</div>)}
      </div>

      <div className={styles.grid}>
        {cells.map((day) => {
          const key = dateKeyOf(day);
          const events = byDay[key] || [];
          const inMonth = day.getMonth() === month;
          const classes = [styles.cell, !inMonth && styles.muted, key === today && styles.today].filter(Boolean).join(' ');

          return (
            <div key={key} className={classes}>
              <span className={styles.dayNum}>{day.getDate()}</span>

              {events.slice(0, MAX_CHIPS).map((o) => (
                <button
                  key={o._id}
                  className={`${styles.chip} ${o.status === 'Completed' ? styles.chipDone : ''}`}
                  style={{ ...priorityStyle(o.priority), borderLeftColor: priorityColor(o.priority) }}
                  onClick={() => onOpenEvent(o._id)}
                  title={`${o.title} (${o.priority})`}
                >
                  <span>{o.startTime} {o.title}</span>
                </button>
              ))}
              {events.length > MAX_CHIPS && (
                <button className={styles.more} onClick={() => onSelectDay(key)}>+{events.length - MAX_CHIPS} more</button>
              )}
            </div>
          );
        })}
      </div>

      <div className={styles.legend}>
        {PRIORITIES.map((p) => (
          <span key={p} className={styles.legendItem}>
            <span className={styles.swatch} style={{ background: priorityColor(p) }} /> {p}
          </span>
        ))}
      </div>
    </div>
  );
}
