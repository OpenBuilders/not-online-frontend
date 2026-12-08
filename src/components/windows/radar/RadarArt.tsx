import { useState, type ReactNode } from 'react';
import { cx } from '@/lib/cx';
import type { RadarItem, RadarType } from '@/data/radar';
import styles from './RadarArt.module.css';
import { typeIcon } from './typeIcon';

/*
  The drawn marks below are the fallback: each type has a rendered icon
  (typeIcon), and a mark only shows if that picture fails to load.

  One quiet mark per type, drawn in the middle of a dark field with most of
  the card left empty. The first covers were patterns edge to edge in lime
  and pink, and a grid of them was hard to look at; one shape in the
  accent colour says the same thing ("this is an exhibition") at a tenth
  of the glare. Drawn on a 100 x 75 box, centred on 50, 37.5.
*/
const MARKS: Record<RadarType, ReactNode> = {
  // a picture on a wall
  exhibition: <rect x="38" y="27" width="24" height="21" fill="none" strokeWidth="3" />,
  // stands in a hall
  fair: (
    <g>
      <rect x="39" y="26.5" width="9.5" height="9.5" />
      <rect x="51.5" y="26.5" width="9.5" height="9.5" />
      <rect x="39" y="39" width="9.5" height="9.5" />
      <rect x="51.5" y="39" width="9.5" height="9.5" />
    </g>
  ),
  // the city-wide one: a ring around a centre
  biennial: (
    <g>
      <circle cx="50" cy="37.5" r="12" fill="none" strokeWidth="3" />
      <circle cx="50" cy="37.5" r="3.5" />
    </g>
  ),
  // seven days
  'art week': (
    <g>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <circle key={i} cx={35 + i * 5} cy="37.5" r="1.8" />
      ))}
    </g>
  ),
  // the hammer coming down
  auction: <path d="M50 26 L62 48 L38 48 Z" />,
  // a circle left open
  'open call': <path d="M58.5 29 A12 12 0 1 0 62 37.5" fill="none" strokeWidth="3" strokeLinecap="round" />,
  // a roof to work under
  residency: <path d="M39 49 V37 A11 11 0 0 1 61 37 V49 Z" />,
  // a coin
  grant: <circle cx="50" cy="37.5" r="10" />,
  // the one that stands out
  prize: <path d="M50 25 L62.5 37.5 L50 50 L37.5 37.5 Z" />,
  // lines of study
  education: (
    <g>
      <rect x="38" y="29" width="24" height="3" />
      <rect x="38" y="36" width="24" height="3" />
      <rect x="38" y="43" width="16" height="3" />
    </g>
  ),
};

interface RadarArtProps {
  item: RadarItem;
  className?: string;
  /** Hides the type and the place — for thumbnails too small to carry them. */
  bare?: boolean;
}

/**
 * Stand-in artwork for a card until real images exist: the type's icon
 * (the drawn mark if it will not load), with where it is pinned to the top
 * corner and the type named small at the foot.
 */
export function RadarArt({ item, className, bare }: RadarArtProps) {
  const online = item.precision === 'none';
  const venue = item.venue || item.inst;
  const [broken, setBroken] = useState(false);

  return (
    <div className={cx(styles.art, item.group === 'call' ? styles.call : styles.event, className)} aria-hidden="true">
      {broken ? (
        <svg className={styles.mark} viewBox="0 0 100 75" preserveAspectRatio="xMidYMid meet">
          {MARKS[item.type]}
        </svg>
      ) : (
        <img className={styles.icon} src={typeIcon(item.type)} alt="" loading="lazy" decoding="async" onError={() => setBroken(true)} />
      )}
      {!bare && (
        <>
          <span className={styles.place}>
            <b>{online ? 'Online' : item.city}</b>
            {!online && venue && <span>{venue}</span>}
          </span>
          <span className={styles.word}>{item.type}</span>
        </>
      )}
    </div>
  );
}
