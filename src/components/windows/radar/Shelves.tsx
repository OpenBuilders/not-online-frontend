import { useState } from 'react';
import { FoldHead } from './FoldHead';
import { RadarCard } from './RadarCard';
import type { Shelf, useFavourites } from './radarQuery';
import styles from './Shelves.module.css';

/**
 * The opening of a list: a few short shelves (shelvesFor in radarQuery.ts)
 * of the same card as everywhere else. A shelf is at most four cards and
 * shows all of them. Its heading folds it away, as a month's does in By
 * date (FoldHead): everything on a shelf is also in the full list under
 * it, so a shelf you do not care about should not be in the way. One
 * shelf starts open, the most urgent one (`lead`), and the rest are
 * headings until asked for. Nothing scrolls sideways.
 */
export function Shelves({
  shelves,
  lead,
  favourites,
}: {
  shelves: Shelf[];
  /** The id of the shelf that starts open (LEAD_SHELF). */
  lead: string;
  favourites: ReturnType<typeof useFavourites>;
}) {
  /** The shelves folded or unfolded by hand; the rest follow the rule. */
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  // Where the leading shelf has too little on it to show, the first one leads.
  const leadId = shelves.some((s) => s.id === lead) ? lead : shelves[0]?.id;

  return (
    <div className={styles.shelves}>
      {shelves.map((shelf) => {
        const open = toggled[shelf.id] ?? shelf.id === leadId;
        return (
          <section key={shelf.id} className={styles.shelf} aria-label={shelf.title}>
            <FoldHead
              title={shelf.title}
              hint={shelf.hint}
              open={open}
              onToggle={() => setToggled((cur) => ({ ...cur, [shelf.id]: !open }))}
            />
            {open && (
              <div className={styles.row}>
                {shelf.items.map((item) => (
                  <RadarCard key={item.id} item={item} saved={favourites.has(item.id)} onToggleSave={() => favourites.toggle(item.id)} />
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
