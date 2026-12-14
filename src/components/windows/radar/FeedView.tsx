import { Fragment, useMemo, useState } from 'react';
import { isOnNow, keyDate, type RadarItem } from '@/data/radar';
import { cx } from '@/lib/cx';
import { FoldHead } from './FoldHead';
import { Empty } from './GridView';
import grid from './GridView.module.css';
import { RadarCard } from './RadarCard';
import styles from './FeedView.module.css';
import type { RadarQuery, useFavourites } from './radarQuery';

interface FeedViewProps {
  items: RadarItem[];
  favourites: ReturnType<typeof useFavourites>;
  query: RadarQuery;
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/**
 * The same list as a calendar you scroll through: what is ongoing first,
 * then one month after another. Always in date order, whatever the sort
 * says — it is read as "what is next", and a calendar in any other order
 * is just a list with dates on it.
 *
 * The heading is the only thing this view adds. Each card already carries
 * its date as one field (DateBadge), so the big day that used to hang
 * beside every card said the same thing twice — "until", then "until"
 * again — and took a column of the width to do it. Without it the cards
 * are the list's own, in the list's own grid.
 *
 * For calls the date is the deadline, so it reads as a run of things
 * closing, which is how anyone applying actually thinks about them.
 * Rolling calls, with no deadline at all, come last.
 *
 * Every section folds away from its heading (FoldHead), which is the
 * button: a hundred ongoing shows should not stand between you and next
 * month. It opens with only the first section unfolded (what is ongoing,
 * or the month that closes first), so the page is a calendar's contents
 * before it is a list.
 */
export function FeedView({ items, favourites, query }: FeedViewProps) {
  const months = useMemo(() => {
    const sorted = [...items].sort((a, b) => keyDate(a).localeCompare(keyDate(b)) || a.title.localeCompare(b.title));
    const groups = new Map<string, RadarItem[]>();
    sorted.forEach((i) => {
      const key = isOnNow(i) ? 'ongoing' : i.group === 'call' && !i.deadline ? 'rolling' : keyDate(i).slice(0, 7);
      groups.set(key, [...(groups.get(key) ?? []), i]);
    });
    return [...groups.entries()];
  }, [items]);

  /** The sections folded or unfolded by hand. The rest follow the rule: only the first is open. */
  const [toggled, setToggled] = useState<Record<string, boolean>>({});

  const heading = (key: string) =>
    key === 'ongoing' ? (
      <>Ongoing</>
    ) : key === 'rolling' ? (
      <>Any time</>
    ) : (
      <>
        {MONTHS[Number(key.slice(5, 7)) - 1]} <span>{key.slice(0, 4)}</span>
      </>
    );

  if (items.length === 0) return <Empty kind="search" query={query} />;

  return (
    <div className={styles.feed}>
      {months.map(([ym, list], index) => {
        const open = toggled[ym] ?? index === 0;
        return (
          <Fragment key={ym}>
            <FoldHead title={heading(ym)} open={open} onToggle={() => setToggled((cur) => ({ ...cur, [ym]: !open }))} />
            {open && (
              <div className={cx(grid.grid, styles.entries)}>
                {list.map((item) => (
                  <RadarCard key={item.id} item={item} saved={favourites.has(item.id)} onToggleSave={() => favourites.toggle(item.id)} />
                ))}
              </div>
            )}
          </Fragment>
        );
      })}
    </div>
  );
}
