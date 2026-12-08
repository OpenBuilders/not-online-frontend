import { cx } from '@/lib/cx';
import styles from './PickMark.module.css';

/**
 * The NOT pick mark: the two words, circled by hand in lime, the way you
 * would ring a line in a listings page with a marker. It replaced a burst
 * seal, which read as a sale sticker; this reads as someone's own note.
 *
 * The ring is drawn once when the mark appears, and then its line trembles
 * a little, the way a hand-drawn line does when it is redrawn frame by
 * frame: three tracings of the same ring, a touch apart, shown in turn
 * (RINGS). Under reduced motion it is one still ring.
 * The words are real text; the hidden span adds what they mean for a screen reader.
 */
const RINGS = [
  'M6 22C4 8 30 3 55 4c24 1 42 6 40 18-2 11-26 15-50 14C22 35 3 31 7 17',
  'M7 23C4 9 29 4 54 3c25 1 43 7 41 19-2 10-27 15-51 13C21 35 4 30 6 16',
  'M5 21C5 7 31 4 56 5c23 0 41 6 39 18-3 11-25 14-49 14C23 36 2 32 8 18',
];

export function PickMark({ className }: { className?: string }) {
  return (
    <span className={cx(styles.mark, className)}>
      NOT pick
      <span className={styles.srOnly}>: an organisation we stand behind</span>
      <svg className={styles.ring} viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
        {RINGS.map((d) => (
          <path key={d} d={d} pathLength={1} />
        ))}
      </svg>
    </span>
  );
}
