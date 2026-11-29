import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import styles from '../styles/layout.module.css';
import Sidebar from '../components/layout/Sidebar';
import Topbar from '../components/layout/Topbar';
import ShellFooter from '../components/layout/ShellFooter';
import ToastHost from '../components/ui/ToastHost';

/**
 * Reusable layout. It receives the current page through `props.children`
 * (written here as the destructured `{ children }`), so every route shares
 * the same sidebar, top bar and footer.
 */
export default function ShellLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false); // useState: mobile drawer
  const { pathname } = useLocation();

  // Close the mobile drawer whenever the route changes
  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  return (
    // A React Fragment groups siblings without adding an extra <div> to the DOM
    <>
      <div className={styles.shell}>
        <Sidebar open={sidebarOpen} onNavigate={() => setSidebarOpen(false)} />
        <div className={`${styles.scrim} ${sidebarOpen ? styles.scrimOn : ''}`} onClick={() => setSidebarOpen(false)} />
        <div className={styles.main}>
          <Topbar onMenuClick={() => setSidebarOpen(true)} />
          <main className={styles.content}>{children}</main>
          <ShellFooter />
        </div>
      </div>
      <ToastHost />
    </>
  );
}
