import useOccasions from '../hooks/useOccasions';
import styles from '../styles/pages.module.css';
import occasionStyles from '../styles/occasions.module.css';
import PageHeader from '../components/ui/PageHeader';

export default function PreferencesPage() {
  const { prefs, updatePrefs, notify } = useOccasions();

  return (
    <>
      <PageHeader title="Settings" subtitle="Preferences are saved in this browser. Your events stay in MongoDB." />
      <section className={`${styles.panel} ${styles.settingsGroup}`}>
        <div className={styles.setting}>
          <div>
            <strong>Theme</strong>
            <span>Switch between light and dark.</span>
          </div>
          <div className={styles.segmented} role="group" aria-label="Theme">
            {['light', 'dark'].map((theme) => (
              <button
                key={theme}
                className={prefs.theme === theme ? styles.segmentOn : ''}
                onClick={() => { updatePrefs({ theme }); notify(`${theme === 'dark' ? 'Dark' : 'Light'} theme on`); }}
              >
                {theme === 'dark' ? 'Dark' : 'Light'}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.setting}>
          <div>
            <strong>Default sorting on All events</strong>
            <span>Priority order is the automatic default.</span>
          </div>
          <select
            className={occasionStyles.select}
            value={prefs.defaultSort}
            onChange={(e) => { updatePrefs({ defaultSort: e.target.value }); notify('Default sorting saved'); }}
            aria-label="Default sorting"
          >
            <option value="priority">Priority (automatic)</option>
            <option value="dateAsc">Date, soonest first</option>
            <option value="dateDesc">Date, latest first</option>
          </select>
        </div>

        <div className={styles.setting}>
          <div>
            <strong>Connected API</strong>
            <span>{import.meta.env.VITE_API_URL || 'http://localhost:8080'}</span>
          </div>
        </div>
      </section>
    </>
  );
}
