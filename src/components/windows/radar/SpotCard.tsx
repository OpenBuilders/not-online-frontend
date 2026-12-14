import { MaterialIcon } from '@/components/shared/MaterialIcon';
import { SPOT_TYPES, type Spot } from '@/data/spots';
import { cx } from '@/lib/cx';
import { openDetail } from './detailStore';
import { Flag } from './Flag';
import { Heart } from './Heart';
import card from './ListCard.module.css';
import { PickMark } from './PickMark';
import { mapsUrl, spotWho } from './spotKit';
import { SpotThumb } from './Thumb';
import { useIsPhone } from './useIsPhone';

/**
 * One spot, in the card every Radar list uses (ListCard.module.css): the
 * preview with the heart on its corner, then what and where (the kind's
 * icon, the country's flag), one line from the person who goes there, who
 * that is, and Maps. A place on our own list (`pick`) gets the
 * dark card and the ringed NOT pick, as a pick does in Events.
 *
 * On a phone it is the summary only, and the whole card opens the details.
 */
export function SpotCard({
  spot,
  saved,
  onSave,
  as: Tag = 'li',
}: {
  spot: Spot;
  saved: boolean;
  onSave: () => void;
  /** 'div' where it sits in a grid that is not a list (Favourites). */
  as?: 'li' | 'div';
}) {
  const phone = useIsPhone();
  const t = SPOT_TYPES[spot.type];
  const pick = spot.pick;
  const who = spotWho(spot);
  return (
    <Tag className={cx(card.card, pick && card.pick)}>
      {pick && <PickMark className={card.pickMark} />}
      <div className={card.thumbWrap}>
        <SpotThumb spot={spot} />
        <Heart corner saved={saved} onToggle={onSave} name={spot.name} />
      </div>
      <div className={card.body}>
        <div className={card.head}>
          <h3 className={card.title}>
            {phone ? (
              <button type="button" className={card.open} onClick={() => openDetail({ kind: 'spot', id: spot.id })}>
                {spot.name}
              </button>
            ) : (
              spot.name
            )}
            {spot.checked && (
              <span className={card.checked} title="We have been, and it holds up">
                <MaterialIcon name="verified" size={14} />
                <span className={card.srOnly}>checked by us</span>
              </span>
            )}
          </h3>
        </div>
        <p className={card.meta}>
          <span className={card.metaText}>
            <span className={card.fact}>
              <MaterialIcon name={t.icon} size={14} className={card.ico} />
              <b>{t.label}</b>
            </span>
            <span className={card.fact}>
              <Flag country={spot.country} className={card.factFlag} />
              {[spot.area, spot.city].filter(Boolean).join(', ')}
            </span>
          </span>
        </p>
        {phone ? (
          spot.quote && <p className={card.blurb}>{spot.quote}</p>
        ) : (
          <div className={card.tail}>
            <div className={card.words}>
              {spot.quote && <p className={card.blurb}>{spot.quote}</p>}
              {who && <p className={card.aside}>by {who}</p>}
            </div>
            <a className={card.action} href={mapsUrl(spot)} target="_blank" rel="noreferrer" aria-label={`Open ${spot.name} in Google Maps`}>
              Maps
              <MaterialIcon name="arrow_outward" size={13} />
            </a>
          </div>
        )}
      </div>
    </Tag>
  );
}
