import { useEffect, useRef } from 'react';
import { MaterialIcon } from '@/components/shared/MaterialIcon';
import { CALL_TYPES, EVENT_TYPES, TYPE_ICON } from '@/data/radar';
import { SPOT_TYPES, type SpotType } from '@/data/spots';
import { cx } from '@/lib/cx';
import styles from './PageInfo.module.css';
import { PickMark } from './PickMark';
import { Underlined } from './Underlined';

export type InfoPage = 'events' | 'spots' | 'calls';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

interface Kind {
  icon: string;
  label: string;
}

interface Copy {
  title: string;
  /** What is in the page, a paragraph each. */
  what: string[];
  /** How to work with it, a line each, with no full stop at its end: the lines are set apart as a list. `**Words**` are marked (Underlined): the names of things on the page. */
  how: string[];
  /** What the ringed NOT pick means here. */
  pick: string;
  kindsTitle: string;
  kinds: Kind[];
}

const COPY: Record<InfoPage, Copy> = {
  events: {
    title: 'Events',
    what: ['Shows, fairs, biennials, art weeks and auctions that are on now or coming up.'],
    how: [
      'Pick a city or browse **Everywhere**',
      '**Until** shows the last day of an event that’s already on',
      'Dates marked ~ are estimates based on when the event usually takes place',
      '**Open** takes you to the organiser’s website for more details',
      'Nothing Club members can tap the heart to save events to **Favourites**',
    ],
    pick: 'Events from organisers and venues we trust',
    kindsTitle: 'Kinds of event',
    kinds: EVENT_TYPES.map((t) => ({ icon: TYPE_ICON[t], label: cap(t) })),
  },
  spots: {
    title: 'Spots',
    what: [
      'Discover hidden spots and local favourites, from coffee shops and record stores to markets and gyms.',
      'Each listing shows which artist in our community recommended it.',
    ],
    how: [
      'Pick a city or browse **Everywhere**',
      '**Maps** opens the locations in your maps app',
      'Nothing Club members can tap the heart to save spots to **Favourites**',
    ],
    pick: 'Places we recommend',
    kindsTitle: 'Kinds of place',
    kinds: (Object.keys(SPOT_TYPES) as SpotType[]).map((t) => SPOT_TYPES[t]),
  },
  calls: {
    title: 'Apply',
    what: [
      'Find opportunities to show your work, get funding or spend time on a new project.',
      'Browse open calls, residencies, grants, prizes and courses.',
    ],
    how: [
      'A **pink ring** means the deadline is within the next 2 weeks. **Any time** means there’s no fixed deadline',
      'Choose **By date** to see what closes first',
      '**Apply** takes you to the organiser’s page, where you can submit your application',
      'Nothing Club members can tap the heart to save an opportunity to **Favourites**',
    ],
    pick: 'Opportunities from organisers we trust',
    kindsTitle: 'Kinds of call',
    kinds: CALL_TYPES.map((t) => ({ icon: TYPE_ICON[t], label: cap(t) })),
  },
};

/** A line of copy with its `**marked**` words underlined. */
const rich = (text: string) => text.split('**').map((part, i) => (i % 2 ? <Underlined key={i}>{part}</Underlined> : part));

function Kinds({ title, kinds }: { title: string; kinds: Kind[] }) {
  return (
    <>
      <h4 className={styles.sub}>{title}</h4>
      <ul className={styles.kinds}>
        {kinds.map((k) => (
          <li key={k.label}>
            <MaterialIcon name={k.icon} size={15} />
            {k.label}
          </li>
        ))}
      </ul>
    </>
  );
}

/**
 * About the page that is open: what is in it and how to work with it, the
 * NOT pick mark, and at the foot what each kind's icon stands for. One
 * panel, three texts; it follows the page, so it can stay open while the
 * pages are flipped through. The names of things on the page (a button, a
 * filter, a mark) are underlined in the text, in the pick mark's own lime.
 *
 * Opened from the "i" on the selected page's tab (beside the tabs on a
 * phone). It floats over the list, which does not move under it. Escape
 * or a press outside closes it; whatever carries `data-radar-info` (its
 * buttons, the tabs) is not outside.
 */
export function PageInfo({ page, onClose, className }: { page: InfoPage; onClose: () => void; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const c = COPY[page];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as Element;
      if (!ref.current?.contains(t) && !t.closest?.('[data-radar-info]')) onClose();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown, true);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown, true);
    };
  }, [onClose]);

  return (
    <div className={cx(styles.panel, className)} role="dialog" aria-label={`About ${c.title}`} ref={ref}>
      <div className={styles.head}>
        <span>{c.title}</span>
        <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
          <MaterialIcon name="close" size={16} />
        </button>
      </div>

      <div className={styles.scroll}>
        {c.what.map((p) => (
          <p key={p} className={styles.what}>
            {p}
          </p>
        ))}
        <ul className={styles.how}>
          {c.how.map((h) => (
            <li key={h}>{rich(h)}</li>
          ))}
        </ul>

        <p className={styles.pickRow}>
          <PickMark className={styles.pick} />
          <span>{c.pick}</span>
        </p>

        <Kinds title={c.kindsTitle} kinds={c.kinds} />
      </div>
    </div>
  );
}
