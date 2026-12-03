import { useEffect, useRef } from 'react';
import { MaterialIcon } from '@/components/shared/MaterialIcon';
import { CALL_TYPES, EVENT_TYPES, TYPE_ICON } from '@/data/radar';
import { SPOT_TYPES, type SpotType } from '@/data/spots';
import { cx } from '@/lib/cx';
import styles from './PageInfo.module.css';
import { PickMark } from './PickMark';
import { useIsPhone } from './useIsPhone';

export type InfoPage = 'events' | 'spots' | 'calls';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

interface Kind {
  icon: string;
  label: string;
}

/** The three ways a dated page is laid out; Spots has the first two. */
const VIEWS: Kind[] = [
  { icon: 'category', label: 'By kind' },
  { icon: 'view_agenda', label: 'List' },
  { icon: 'calendar_month', label: 'By date' },
];

interface Copy {
  title: string;
  /** What is in the page, in a sentence or two. */
  what: string;
  /** How to work with it, a line each. `phone` replaces `text` where a card opens the details. */
  how: { text: string; phone?: string }[];
  /** What the ringed NOT pick means here. */
  pick: string;
  kindsTitle: string;
  kinds: Kind[];
  views: Kind[];
}

const COPY: Record<InfoPage, Copy> = {
  events: {
    title: 'Events',
    what: 'Shows, fairs, biennials, art weeks and auctions that are on now or coming up.',
    how: [
      { text: 'Choose a city, or leave it on Everywhere.' },
      { text: 'Read it three ways: folded by kind, as a list, or down the calendar.' },
      { text: 'The date is when it runs. "until" means it is on now; a "~" means the dates are the usual ones, not announced yet.' },
      { text: 'Open goes to the organiser’s site.', phone: 'Tap a line or a card for the details and the way to the site.' },
      { text: 'The heart keeps it in Favourites, which is for patrons.' },
    ],
    pick: 'We trust these organisers and places.',
    kindsTitle: 'Kinds of event',
    kinds: EVENT_TYPES.map((t) => ({ icon: TYPE_ICON[t], label: cap(t) })),
    views: VIEWS,
  },
  spots: {
    title: 'Spots',
    what: 'Places artists actually go to when nothing is on: bars, bookshops, markets, somewhere to work. Each one comes from a person we know, named on it.',
    how: [
      { text: 'Choose a city, or look everywhere.' },
      { text: 'Folded by kind of place, or as a list.' },
      { text: 'Maps opens the place in your own maps.', phone: 'Tap a line or a card for who goes there, why, and the way to Maps.' },
      { text: 'The heart keeps it in Favourites, which is for patrons.' },
    ],
    pick: 'We trust these places.',
    kindsTitle: 'Kinds of place',
    kinds: (Object.keys(SPOT_TYPES) as SpotType[]).map((t) => SPOT_TYPES[t]),
    views: VIEWS.slice(0, 2),
  },
  calls: {
    title: 'Apply',
    what: 'Open calls, residencies, grants, prizes and courses you can apply to this round.',
    how: [
      { text: 'The date is the deadline. Ringed in pink, it closes within two weeks. "any time" has no deadline.' },
      { text: 'By date puts them in the order they close.' },
      { text: 'Apply goes to the organiser’s own page; nothing is sent through us.', phone: 'Tap a line or a card for the fee, what you get and the way to apply.' },
      { text: 'The heart keeps it in Favourites, which is for patrons.' },
    ],
    pick: 'We trust these organisations.',
    kindsTitle: 'Kinds of call',
    kinds: CALL_TYPES.map((t) => ({ icon: TYPE_ICON[t], label: cap(t) })),
    views: VIEWS,
  },
};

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
 * NOT pick mark, and at the foot what each of its icons stands for. One
 * panel, three texts; it follows the page, so it can stay open while the
 * pages are flipped through.
 *
 * Opened from the "i" on the selected page's tab (beside the tabs on a
 * phone). It floats over the list, which does not move under it. Escape
 * or a press outside closes it; whatever carries `data-radar-info` (its
 * buttons, the tabs) is not outside.
 */
export function PageInfo({ page, onClose, className }: { page: InfoPage; onClose: () => void; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const phone = useIsPhone();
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
        <p className={styles.what}>{c.what}</p>
        <ul className={styles.how}>
          {c.how.map((h) => (
            <li key={h.text}>{phone && h.phone ? h.phone : h.text}</li>
          ))}
        </ul>

        <p className={styles.pickRow}>
          <PickMark className={styles.pick} />
          <span>{c.pick}</span>
        </p>

        <Kinds title={c.kindsTitle} kinds={c.kinds} />
        <Kinds title="Views" kinds={c.views} />
      </div>
    </div>
  );
}
