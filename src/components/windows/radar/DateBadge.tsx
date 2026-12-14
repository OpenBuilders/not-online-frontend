import { MaterialIcon } from '@/components/shared/MaterialIcon';
import type { RadarItem } from '@/data/radar';
import { cx } from '@/lib/cx';
import styles from './DateBadge.module.css';
import { dateInfo } from './radarQuery';

/**
 * A listing's date, the same on every card, row and sheet: a quiet grey
 * field, black figures, a calendar before them, always dd.mm.yy.
 *
 *   until 17.01.27     on now, and the day it ends
 *   10–17.12.26        still ahead
 *   closes 07.12.26    a call's deadline (ringed in pink with two weeks or less to go)
 *   any time           a rolling call
 *   ~22–24.10.27       estimated: the usual calendar, not announced yet
 *
 * It replaced a line of words and chips ("now", "until 5 dec", "in 12
 * days", "estimated") that was written differently in each view.
 */
export function DateBadge({ item, className }: { item: RadarItem; className?: string }) {
  const d = dateInfo(item);
  if (!d) return null;
  const hint = [d.estimated && 'Estimated: follows the usual calendar, not announced yet', d.left && `Closes ${d.left}`]
    .filter(Boolean)
    .join('. ');
  return (
    <span className={cx(styles.badge, d.urgent && styles.urgent, className)} title={hint || undefined}>
      <MaterialIcon name={d.text === 'any time' ? 'all_inclusive' : 'calendar_today'} size={12} />
      {d.lead && <span className={styles.lead}>{d.lead}</span>}
      <span className={styles.num}>
        {d.estimated && <span aria-hidden="true">~</span>}
        {d.text}
      </span>
      {d.estimated && <span className={styles.srOnly}>, estimated</span>}
    </span>
  );
}
