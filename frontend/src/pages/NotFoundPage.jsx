import { useLocation, useNavigate } from 'react-router-dom';
import styles from '../styles/pages.module.css';

export default function NotFoundPage() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  return (
    <div className={styles.notFound}>
      <div className={styles.bigCode}>404</div>
      <h1>This page does not exist</h1>
      <p className={styles.mutedText} style={{ margin: '10px 0 22px' }}>
        There is nothing at <code>{pathname}</code>.
      </p>
      <button className="btn btnPrimary" onClick={() => navigate('/')}>Return to dashboard</button>
    </div>
  );
}
