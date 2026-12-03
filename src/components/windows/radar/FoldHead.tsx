import type { ReactNode } from 'react';
import { MaterialIcon } from '@/components/shared/MaterialIcon';
import { cx } from '@/lib/cx';
import styles from './FoldHead.module.css';

interface FoldHeadProps {
  /** The section's name. A span inside it is drawn quieter (the year after a month). */
  title: ReactNode;
  /** A few quiet words after the name. */
  hint?: ReactNode;
  open: boolean;
  onToggle: () => void;
}

/**
 * The heading of a section of a list, and the button that folds it away:
 * a month in By date, a shelf or "All events" in List. One heading for all
 * of them, so a section looks and folds the same wherever it is.
 *
 * The arrow sits right after the name on a desktop and at the far end of
 * the line on a phone, where the thumb is. The heading sticks to the top
 * while its section is scrolled through.
 */
export function FoldHead({ title, hint, open, onToggle }: FoldHeadProps) {
  return (
    <h3 className={styles.head}>
      <button type="button" className={styles.fold} onClick={onToggle} aria-expanded={open}>
        <span className={styles.name}>{title}</span>
        {hint && <span className={styles.hint}>{hint}</span>}
        <MaterialIcon name="expand_more" size={22} className={cx(styles.chev, open && styles.chevOpen)} />
      </button>
    </h3>
  );
}
