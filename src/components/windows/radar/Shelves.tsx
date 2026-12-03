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
 * it, so a shelf you do not care about should not be in the way.
 * Nothing scrolls sideways.
 */
export function Shelves({ shelves, favourites }: { shelves: Shelf[]; favourites: ReturnType<typeof useFavourites> }) {
  /** The shelves folded away. */
  const [closed, setClosed] = useState<string[]>([]);

  return (
    <div className={styles.shelves}>
      {shelves.map((shelf) => {
        const open = !closed.includes(shelf.id);
        return (
          <section key={shelf.id} className={styles.shelf} aria-label={shelf.title}>
            <FoldHead
              title={shelf.title}
              hint={shelf.hint}
              open={open}
              onToggle={() => setClosed((cur) => (open ? [...cur, shelf.id] : cur.filter((k) => k !== shelf.id)))}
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
