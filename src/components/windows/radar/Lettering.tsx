import { useState, type ReactNode } from 'react';
import styles from './ListCard.module.css';

/**
 * Where the bundled pictures are: beside the generator that drew them, in
 * the sandbox, which switches them on with VITE_RADAR_LETTERING=bundled.
 * The product does not carry them; there a record shows lettering only
 * when it names its own picture, as records from the database will.
 */
const BUNDLED = import.meta.env.VITE_RADAR_LETTERING === 'bundled';

/**
 * A listing's or a spot's preview as lettering: its name set as a block of
 * type and crossed with its kind's illustration. The picture is drawn ahead
 * of time (scripts/radar-data/lettering/prerender.mjs), one file per id, so
 * the app does no drawing of its own; the generator runs where a place is
 * added, not where it is shown.
 *
 * A record names its own picture (`src`), or, where the bundled set is
 * switched on, has one found by its id.
 *
 * `children` is what shows where there is no picture, or it will not
 * load: the kind's icon.
 */
export function Lettering({ id, src, children }: { id: string; src?: string; children: ReactNode }) {
  const url = src ?? (BUNDLED ? `/assets/radar/lettering/${id}.webp` : null);
  const [missing, setMissing] = useState(false);
  if (!url || missing) return <>{children}</>;
  return (
    <span className={styles.thumb} aria-hidden="true">
      <img
        className={styles.thumbImg}
        src={url}
        alt=""
        loading="lazy"
        decoding="async"
        onError={() => setMissing(true)}
      />
    </span>
  );
}
