import { useState } from 'react';
import { MaterialIcon } from '@/components/shared/MaterialIcon';
import type { RadarItem } from '@/data/radar';
import { SPOT_TYPES, type Spot } from '@/data/spots';
import { cx } from '@/lib/cx';
import { Lettering } from './Lettering';
import card from './ListCard.module.css';
import { RadarArt } from './RadarArt';
import { typeIcon } from './typeIcon';

/**
 * A listing's preview square, the same in a card and in the details: a
 * featured pick's own poster, or lettering made from the name (Lettering),
 * with the type's icon behind it for a record whose picture is missing.
 * Its side is the --thumb of whatever it sits in. Inside a NOT pick's card
 * the lettering and the icon are turned to black on lime (ListCard.module.css).
 */
export function ListingThumb({ item }: { item: RadarItem }) {
  const poster = item.feature?.image;
  const icon = <RadarArt item={item} bare className={card.thumb} />;
  if (poster) {
    return (
      <span className={cx(card.thumb, card.poster)}>
        <img className={card.thumbImg} src={poster} alt="" loading="lazy" decoding="async" />
      </span>
    );
  }
  return (
    <Lettering id={item.id} src={item.lettering}>
      {icon}
    </Lettering>
  );
}

/** A spot's preview square: its lettering, or the kind of place as its icon where that is missing (a plain glyph if the icon will not load either). */
export function SpotThumb({ spot }: { spot: Spot }) {
  const [broken, setBroken] = useState(false);
  const drawn = (
    <span className={cx(card.thumb, card.spotThumb)} aria-hidden="true">
      {broken ? (
        <MaterialIcon name={SPOT_TYPES[spot.type].icon} size={28} />
      ) : (
        <img className={card.thumbImg} src={typeIcon(spot.type)} alt="" loading="lazy" decoding="async" onError={() => setBroken(true)} />
      )}
    </span>
  );
  return (
    <Lettering id={spot.id} src={spot.lettering}>
      {drawn}
    </Lettering>
  );
}
