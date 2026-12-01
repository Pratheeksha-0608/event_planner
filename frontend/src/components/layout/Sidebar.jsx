import { NavLink, useLocation } from 'react-router-dom';
import styles from '../../styles/layout.module.css';
import Icon from '../ui/Icon';

const LINKS = [
  { to: '/', label: 'Dashboard', icon: 'dashboard', end: true },
  { to: '/events', label: 'All events', icon: 'list', end: true },
  { to: '/events/new', label: 'Add event', icon: 'plus', end: true },
  { to: '/calendar', label: 'Calendar', icon: 'calendar', end: true },
  { to: '/priorities', label: 'Priorities', icon: 'flag', end: true },
  { to: '/completed', label: 'Completed', icon: 'check', end: true },
  { to: '/settings', label: 'Settings', icon: 'settings', end: true },
];

// PROPS: `open` and `onNavigate` come from the parent layout (one-way data flow)
export default function Sidebar({ open, onNavigate }) {
  const { pathname } = useLocation(); // useLocation: which URL are we on?

  // "All events" should also stay highlighted on /events/:id and /events/edit/:id
  const onEventDetail = pathname.startsWith('/events/') && pathname !== '/events/new';

  return (
    <aside className={`${styles.sidebar} ${open ? styles.sidebarOpen : ''}`} aria-label="Main navigation">
      <div className={styles.brand}>
        <span className={styles.brandMark}><Icon name="calendar" size={18} /></span>
        Event Planner
      </div>

      <nav className={styles.nav}>
        {LINKS.map((item) => (
          // NavLink gives us `isActive`, so the current page is highlighted automatically
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `${styles.link} ${isActive || (item.to === '/events' && onEventDetail) ? styles.linkActive : ''}`
            }
          >
            <Icon name={item.icon} />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className={styles.sideFooter}>High first, then nearest date.</div>
    </aside>
  );
}
