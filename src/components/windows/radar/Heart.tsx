import { cx } from '@/lib/cx';
import styles from './Heart.module.css';

interface HeartProps {
  saved: boolean;
  onToggle: () => void;
  /** What is being saved, for the button's name. */
  name: string;
  /** On a dark card. */
  dark?: boolean;
  /** Sits on the corner of a preview square instead of taking a place in the text. */
  corner?: boolean;
  className?: string;
}

/**
 * The save button, one for every list: an outlined heart that fills pink
 * when saved. Drawn here rather than taken from the icon font, which is
 * loaded without its fill axis.
 *
 * On a card it rides the preview's corner (`corner`): beside the title it
 * took a column of the card's width for one small mark, and on a phone
 * that column was a fifth of the line.
 */
export function Heart({ saved, onToggle, name, dark, corner, className }: HeartProps) {
  return (
    <button
      type="button"
      className={cx(styles.heart, saved && styles.on, dark && styles.dark, corner && styles.corner, className)}
      onClick={onToggle}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${name} from favourites` : `Save ${name}`}
    >
      <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
        <path d="M12 20.3l-1.2-1.1C6 14.9 3 12.1 3 8.7 3 6 5.1 4 7.7 4c1.6 0 3.2.8 4.3 2 1.1-1.2 2.7-2 4.3-2C18.9 4 21 6 21 8.7c0 3.4-3 6.2-7.8 10.5L12 20.3z" />
      </svg>
    </button>
  );
}
