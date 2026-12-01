import { useEffect, useRef } from 'react';
import styles from '../../styles/occasions.module.css';
import Icon from '../ui/Icon';

// CONTROLLED input: its value comes from state held by the parent (`value`),
// and every keystroke is sent back up through `onChange`.
export default function SearchBar({ value, onChange }) {
  const inputRef = useRef(null); // useRef: direct access to the DOM element

  // Press "/" anywhere on the page to jump into the search box
  useEffect(() => {
    const onKey = (e) => {
      const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
      if (e.key === '/' && !typing) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className={styles.searchBox}>
      <Icon name="search" size={18} />
      <input
        ref={inputRef}
        className={styles.searchInput}
        type="search"
        placeholder="Search title, category or location  (press / to focus)"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Search events"
      />
    </div>
  );
}
