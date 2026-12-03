import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { MaterialIcon } from '@/components/shared/MaterialIcon';
import { TYPE_ICON, type RadarItem } from '@/data/radar';
import { SPOT_TYPES, type Spot } from '@/data/spots';
import { cx } from '@/lib/cx';
import { useCatalogue } from './catalogue';
import { DateBadge } from './DateBadge';
import styles from './DetailSheet.module.css';
import { closeDetail, useDetail } from './detailStore';
import { DoorChip } from './DoorChip';
import { Flag } from './Flag';
import card from './ListCard.module.css';
import { PickMark } from './PickMark';
import { dateInfo, feeLine, type useFavourites } from './radarQuery';
import { mapsUrl, spotWho } from './spotKit';
import { ListingThumb, SpotThumb } from './Thumb';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** One fact in the details: its mark, then the words. */
function Fact({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className={styles.fact}>
      <span className={styles.factIcon}>{icon}</span>
      <span>{children}</span>
    </li>
  );
}

/**
 * Everything about one listing or one spot, over the list it came from.
 * On a phone a card is only a summary — preview, name, date, the type and
 * country as marks — and this is where the rest is: the words, the venue,
 * a call's fee and who it is for, saving it, and the way out.
 *
 * One sheet for the window, opened through detailStore, in the middle of
 * it; it stays clear of the foot, where the phone's close button floats. Escape, the
 * close button or a press outside closes it, and focus goes back to the
 * card it was opened from.
 */
export function DetailSheet({ favourites }: { favourites: ReturnType<typeof useFavourites> }) {
  const ref = useDetail();
  const { itemById, spotById } = useCatalogue();
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const item = ref?.kind === 'item' ? itemById[ref.id] : undefined;
  const spot = ref?.kind === 'spot' ? spotById[ref.id] : undefined;
  const shown = Boolean(item ?? spot);

  useEffect(() => {
    if (shown) closeRef.current?.focus();
  }, [shown, ref?.id]);

  // Leaving the window closes it too, so it never opens again on its own.
  useEffect(() => closeDetail, []);

  if (!item && !spot) return null;

  /** Tab stays inside while it is open. */
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      closeDetail();
      return;
    }
    if (e.key !== 'Tab') return;
    const stops = sheetRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
    if (!stops || stops.length === 0) return;
    const first = stops[0];
    const last = stops[stops.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const id = (item ?? spot)!.id;
  const name = item ? item.title : spot!.name;
  const saved = favourites.has(id);
  const pick = item ? item.pick : spot!.pick;

  return (
    <div className={styles.scrim} onPointerDown={(e) => e.target === e.currentTarget && closeDetail()}>
      <div className={styles.sheet} role="dialog" aria-modal="true" aria-labelledby="radar-detail-title" ref={sheetRef} onKeyDown={onKeyDown}>
        <button type="button" className={styles.close} onClick={closeDetail} aria-label="Close" ref={closeRef}>
          <MaterialIcon name="close" size={18} />
        </button>

        <div className={styles.scroll}>
          <header className={styles.top}>
            <div className={cx(styles.thumb, pick && card.inverse)}>{item ? <ListingThumb item={item} /> : <SpotThumb spot={spot!} />}</div>
            <div className={styles.topText}>
              {pick && <PickMark className={styles.pickMark} />}
              <h3 className={styles.title} id="radar-detail-title">
                {name}
                {spot?.checked && (
                  <span className={styles.checked} title="We have been, and it holds up">
                    <MaterialIcon name="verified" size={15} />
                    <span className={styles.srOnly}>checked by us</span>
                  </span>
                )}
              </h3>
              {item && <DateBadge item={item} />}
            </div>
          </header>

          {item ? <ItemBody item={item} /> : <SpotBody spot={spot!} />}
        </div>

        <footer className={styles.actions}>
          <button type="button" className={cx(styles.save, saved && styles.saved)} onClick={() => favourites.toggle(id)} aria-pressed={saved}>
            <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
              <path d="M12 20.3l-1.2-1.1C6 14.9 3 12.1 3 8.7 3 6 5.1 4 7.7 4c1.6 0 3.2.8 4.3 2 1.1-1.2 2.7-2 4.3-2C18.9 4 21 6 21 8.7c0 3.4-3 6.2-7.8 10.5L12 20.3z" />
            </svg>
            {saved ? 'Saved' : 'Save'}
          </button>
          <a className={styles.go} href={item ? item.url : mapsUrl(spot!)} target="_blank" rel="noreferrer">
            {item ? (item.group === 'call' ? 'Apply' : 'Open the site') : 'Open in Maps'}
            <MaterialIcon name="arrow_outward" size={15} />
          </a>
        </footer>
      </div>
    </div>
  );
}

function ItemBody({ item }: { item: RadarItem }) {
  const call = item.group === 'call';
  const online = item.precision === 'none';
  const d = dateInfo(item);
  const venue = item.venue || item.inst;
  const when = [d?.left && `Closes ${d.left}.`, d?.estimated && 'The dates are estimated: they follow the usual calendar and are not announced yet.']
    .filter(Boolean)
    .join(' ');
  return (
    <>
      <ul className={styles.facts}>
        <Fact icon={<MaterialIcon name={TYPE_ICON[item.type]} size={16} />}>{cap(item.type)}</Fact>
        <Fact icon={online ? <MaterialIcon name="language" size={16} /> : <Flag country={item.country} />}>
          {online ? 'Online' : [venue, item.city, item.country].filter(Boolean).join(', ')}
        </Fact>
        {when && <Fact icon={<MaterialIcon name="calendar_today" size={16} />}>{when}</Fact>}
        {call && item.fee && <Fact icon={<MaterialIcon name="payments" size={16} />}>{cap(feeLine(item.fee))}</Fact>}
        {call && item.who && <Fact icon={<MaterialIcon name="group" size={16} />}>{item.who}</Fact>}
        {call && item.get && <Fact icon={<MaterialIcon name="redeem" size={16} />}>{item.get}</Fact>}
      </ul>
      {call && item.door !== null && (
        <p className={styles.door}>
          <DoorChip door={item.door} size="md" />
        </p>
      )}
      {item.note && <p className={styles.note}>{item.note}</p>}
    </>
  );
}

function SpotBody({ spot }: { spot: Spot }) {
  const t = SPOT_TYPES[spot.type];
  const who = spotWho(spot);
  return (
    <>
      <ul className={styles.facts}>
        <Fact icon={<MaterialIcon name={t.icon} size={16} />}>{t.label}</Fact>
        <Fact icon={<Flag country={spot.country} />}>{[spot.area, spot.city, spot.country].filter(Boolean).join(', ')}</Fact>
        {who && <Fact icon={<MaterialIcon name="record_voice_over" size={16} />}>Recommended by {who}</Fact>}
      </ul>
      {spot.quote && <p className={styles.note}>{spot.quote}</p>}
      {spot.goodFor.length > 0 && (
        <p className={styles.good}>
          <span className={styles.goodLabel}>Good for</span>
          {spot.goodFor.map((g) => (
            <span key={g} className={styles.goodChip}>
              {g}
            </span>
          ))}
        </p>
      )}
    </>
  );
}
