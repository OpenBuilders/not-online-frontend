import { useState } from 'react';
import { MaterialIcon } from '@/components/shared/MaterialIcon';
import type { RadarItem } from '@/data/radar';
import { SPOT_TYPES, type Spot } from '@/data/spots';
import { cx } from '@/lib/cx';
import { Lettering } from './Lettering';
import card from './ListCard.module.css';
import { usePreviewMode } from './previewStore';
import { RadarArt } from './RadarArt';
import { typeIcon } from './typeIcon';

/**
 * A listing's preview square, the same in a card and in the details: a
 * featured pick's own poster, or the type's icon, or lettering made from
 * the name while the two are being compared (previewStore). Its side is
 * the --thumb of whatever it sits in. Inside a NOT pick's card the icon
 * and the lettering are turned to black on lime (ListCard.module.css).
 */
export function ListingThumb({ item }: { item: RadarItem }) {
  const preview = usePreviewMode();
  const poster = item.feature?.image;
  const icon = <RadarArt item={item} bare className={card.thumb} />;
  if (poster) {
    return (
      <span className={cx(card.thumb, card.poster)}>
        <img className={card.thumbImg} src={poster} alt="" loading="lazy" decoding="async" />
      </span>
    );
  }
  return preview === 'lettering' ? <Lettering id={item.id} src={item.lettering}>{icon}</Lettering> : icon;
}

/** A spot's preview square: the kind of place as its icon (a plain glyph if the picture will not load), or its lettering. */
export function SpotThumb({ spot }: { spot: Spot }) {
  const [broken, setBroken] = useState(false);
  const preview = usePreviewMode();
  const drawn = (
    <span className={cx(card.thumb, card.spotThumb)} aria-hidden="true">
      {broken ? (
        <MaterialIcon name={SPOT_TYPES[spot.type].icon} size={28} />
      ) : (
        <img className={card.thumbImg} src={typeIcon(spot.type)} alt="" loading="lazy" decoding="async" onError={() => setBroken(true)} />
      )}
    </span>
  );
  return preview === 'icons' ? drawn : <Lettering id={spot.id} src={spot.lettering}>{drawn}</Lettering>;
}
