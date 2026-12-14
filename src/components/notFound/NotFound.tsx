import styles from './NotFound.module.css';
import { Silence } from './Silence';

/**
 * The 404: four minutes and four seconds of nothing (Silence). It was
 * chosen from eight versions that were compared behind a switcher; the
 * others and the switcher are gone.
 */
export function NotFound() {
  return (
    <div className={styles.root}>
      <Silence />
    </div>
  );
}
