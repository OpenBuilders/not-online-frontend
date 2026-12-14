import { MaterialIcon } from '@/components/shared/MaterialIcon';
import { isOnNow, type RadarItem } from '@/data/radar';
import { Flag } from './Flag';
import styles from './PickFeature.module.css';
import { PickMark } from './PickMark';
import { wordSpan } from './radarQuery';

/**
 * A NOT pick given the whole row: a dark panel no taller than a card, with
 * the poster lying on it as a print, whole and knocked a little off true,
 * hanging over the panel's top and bottom edges. Then one line that is the
 * whole message, the title and its dates at the same size, and under it
 * where. Lime for the dates and for the ring round "NOT pick".
 *
 * The whole banner is the link: no button in it and nothing else to press,
 * so it reads as a listing and not as an advert. The arrow in the corner
 * is only the sign that it goes somewhere.
 */
export function PickFeature({ item }: { item: RadarItem }) {
  const feature = item.feature;
  if (!feature) return null;
  return (
    <a className={styles.feature} href={item.url} target="_blank" rel="noreferrer">
      <span className={styles.print}>
        <img src={feature.image} alt="" />
      </span>

      <span className={styles.body}>
        <span className={styles.top}>
          <PickMark />
          <span className={styles.kicker}>{feature.kicker}</span>
          {isOnNow(item) && <span className={styles.now}>ongoing</span>}
        </span>
        <span className={styles.title}>
          {item.title}
          {/* The space sits outside the unbreakable dates, so on a narrow phone they drop to a line of their own instead of being cut. */}
          {item.start && ' '}
          {item.start && <span className={styles.when}>{wordSpan(item.start, item.end)}</span>}
        </span>
        <span className={styles.where}>
          <Flag country={item.country} />
          <span>
            <b>{item.venue}</b> · {feature.address}
          </span>
        </span>
      </span>

      <MaterialIcon name="arrow_outward" size={16} className={styles.go} />
    </a>
  );
}
