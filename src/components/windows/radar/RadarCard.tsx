import { MaterialIcon } from '@/components/shared/MaterialIcon';
import { TYPE_ICON, type RadarItem } from '@/data/radar';
import { cx } from '@/lib/cx';
import { DateBadge } from './DateBadge';
import { openDetail } from './detailStore';
import { DoorChip } from './DoorChip';
import { Flag } from './Flag';
import { Heart } from './Heart';
import styles from './ListCard.module.css';
import { PickMark } from './PickMark';
import { feeLine } from './radarQuery';
import { ListingThumb } from './Thumb';
import { useIsPhone } from './useIsPhone';

interface RadarCardProps {
  item: RadarItem;
  saved: boolean;
  onToggleSave: () => void;
}

/**
 * One listing, in the card every Radar list uses (ListCard.module.css):
 *
 *   [ preview ]  Title ................ [ date ]
 *   [  heart  ]  (type) fair · (flag) Venue, City
 *                a line or two on why ...... Open ->
 *
 * The date is one field (DateBadge), on the title's line where there is
 * room and under it where there is not. The type and the place each lead
 * with a small mark: the type's icon, the country's flag. The heart rides
 * the preview's corner.
 *
 * On a phone the card is a summary: preview, title, date, the type and the
 * city. The ringed NOT pick has the card's top right corner. The whole card opens the details (DetailSheet),
 * where the words, the fee and the way out are. That keeps a card exactly
 * as tall as its preview, with the same margin round it on every side.
 */
export function RadarCard({ item, saved, onToggleSave }: RadarCardProps) {
  const phone = useIsPhone();
  const pick = item.pick;
  const call = item.group === 'call';
  const online = item.precision === 'none';
  const venue = item.venue || item.inst;
  const why = call ? item.get || item.note : item.note;
  // Said only when there is something to say: "fee not stated" on every other card was noise. The details have it in full.
  const fee = !call || !item.fee || item.fee === 'unknown' ? '' : item.fee.startsWith('paid') ? 'fee' : feeLine(item.fee);

  return (
    <article className={cx(styles.card, pick && styles.pick)}>
      {pick && <PickMark className={styles.pickMark} />}
      <div className={styles.thumbWrap}>
        <ListingThumb item={item} />
        <Heart corner saved={saved} onToggle={onToggleSave} name={item.title} />
      </div>

      <div className={styles.body}>
        <div className={styles.head}>
          <h3 className={styles.title}>
            {phone ? (
              <button type="button" className={styles.open} onClick={() => openDetail({ kind: 'item', id: item.id })}>
                {item.title}
              </button>
            ) : (
              item.title
            )}
          </h3>
          <DateBadge item={item} className={styles.date} />
        </div>

        <p className={styles.meta}>
          <span className={styles.metaText}>
            <span className={styles.fact}>
              <MaterialIcon name={TYPE_ICON[item.type]} size={14} className={styles.ico} />
              <b>{item.type}</b>
            </span>
            {fee && <span className={styles.fact}>{fee}</span>}
            <span className={styles.fact}>
              {online ? <MaterialIcon name="language" size={14} className={styles.ico} /> : <Flag country={item.country} className={styles.factFlag} />}
              {online ? (
                'Online'
              ) : (
                <>
                  {venue && <span className={styles.venue}>{venue}, </span>}
                  {item.city}
                </>
              )}
            </span>
          </span>
          {call && item.door !== null && !phone && <DoorChip door={item.door} />}
        </p>

        {/* The words and the way out are the details' on a phone. */}
        {!phone && (
          <div className={styles.tail}>
            <div className={styles.words}>{why && <p className={styles.blurb}>{why}</p>}</div>
            <a className={styles.action} href={item.url} target="_blank" rel="noreferrer">
              {call ? 'Apply' : 'Open'}
              <MaterialIcon name="arrow_outward" size={13} />
            </a>
          </div>
        )}
      </div>
    </article>
  );
}
