import { Link, useLocation, useNavigate } from 'react-router-dom';
import styles from '../../styles/layout.module.css';
import Icon from '../ui/Icon';
import useOccasions from '../../hooks/useOccasions';
import useAuth from '../../hooks/useAuth';

// useLocation().pathname -> readable page title for the top bar
const titleFor = (pathname) => {
  if (pathname === '/') return 'Dashboard';
  if (pathname === '/events') return 'All events';
  if (pathname === '/events/new') return 'Add event';
  if (pathname.startsWith('/events/edit/')) return 'Edit event';
  if (pathname.startsWith('/events/')) return 'Event details';
  if (pathname === '/calendar') return 'Calendar';
  if (pathname === '/priorities') return 'Priorities';
  if (pathname === '/completed') return 'Completed events';
  if (pathname === '/settings') return 'Settings';
  return 'Page not found';
};

export default function Topbar({ onMenuClick }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { prefs, updatePrefs } = useOccasions();
  const { user, logout } = useAuth();
  const isDark = prefs.theme === 'dark';

  return (
    <div className={styles.topbar}>
      <button className={`${styles.iconBtn} ${styles.menuBtn}`} onClick={onMenuClick} aria-label="Open navigation">
        <Icon name="menu" />
      </button>
      <span className={styles.topTitle}>{titleFor(pathname)}</span>
      <span className={styles.topSpacer} />
      <button
        className={styles.iconBtn}
        onClick={() => updatePrefs({ theme: isDark ? 'light' : 'dark' })}
        aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      >
        <Icon name={isDark ? 'sun' : 'moon'} />
      </button>
      <button className="btn btnPrimary" onClick={() => navigate('/events/new')}>
        <Icon name="plus" size={16} /> New event
      </button>
      <Link to="/calendar" className={styles.iconBtn} aria-label="Open calendar"><Icon name="calendar" /></Link>
      <button className="btn btnGhost" onClick={logout} title={user?.email}>
        Logout
      </button>
    </div>
  );
}
