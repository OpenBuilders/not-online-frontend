import type { ReactNode } from 'react';
import styles from './Underlined.module.css';

/**
 * A word or two underlined by hand in lime: the same marker, and the same
 * trembling line, as the ring round "NOT pick" (PickMark). Three tracings
 * of one stroke, a touch apart, shown in turn; under reduced motion it is
 * one still line.
 *
 * The words are heavier too, so what is marked does not depend on a lime
 * line on white being seen. It does not break across lines: it is for a
 * name, not a sentence.
 */
const LINES = [
  'M1 3.6C16 2.2 30 4.6 46 3.2c15-1.3 30 1.2 44 .2 4-.3 7-.2 9 .1',
  'M1.5 3C15 4.2 31 2.4 47 3.6c14 1 29-1 43 0 4 .3 6 .5 8.5 .2',
  'M.5 3.4C17 2.6 29 3.9 45 2.8c16-1.1 31 1.6 45 .9 3-.2 6 0 9.5 .3',
];

export function Underlined({ children }: { children: ReactNode }) {
  return (
    <b className={styles.marked}>
      {children}
      <svg className={styles.line} viewBox="0 0 100 6" preserveAspectRatio="none" aria-hidden="true">
        {LINES.map((d) => (
          <path key={d} d={d} pathLength={1} />
        ))}
      </svg>
    </b>
  );
}
