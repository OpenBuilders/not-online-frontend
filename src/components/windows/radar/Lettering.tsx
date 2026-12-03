import { useState, type ReactNode } from 'react';
import styles from './ListCard.module.css';

/**
 * A listing's or a spot's preview as lettering: its name set as a block of
 * type and crossed with its kind's illustration. The picture is drawn ahead
 * of time (scripts/radar-data/lettering/prerender.mjs), one file per id, so
 * the app does no drawing of its own; the generator runs where a place is
 * added, not where it is shown.
 *
 * The bundled pictures are found by id. A record added later, in the
 * database, has no file here and names its own picture (`src`).
 *
 * `children` is what shows if the picture is missing (a listing added
 * without a prerender run): the kind's icon, as in the Icons mode.
 */
export function Lettering({ id, src, children }: { id: string; src?: string; children: ReactNode }) {
  const [missing, setMissing] = useState(false);
  if (missing) return <>{children}</>;
  return (
    <span className={styles.thumb} aria-hidden="true">
      <img
        className={styles.thumbImg}
        src={src ?? `/assets/radar/lettering/${id}.webp`}
        alt=""
        loading="lazy"
        decoding="async"
        onError={() => setMissing(true)}
      />
    </span>
  );
}
