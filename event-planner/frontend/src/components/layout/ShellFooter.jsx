import styles from '../../styles/layout.module.css';

export default function ShellFooter() {
  return (
    <footer className={styles.footer}>
      <span>Event Planner · React, Express and MongoDB</span>
      <span>{new Date().getFullYear()}</span>
    </footer>
  );
}
