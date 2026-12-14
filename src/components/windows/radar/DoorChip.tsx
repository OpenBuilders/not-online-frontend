import { MaterialIcon } from '@/components/shared/MaterialIcon';
import type { Door } from '@/data/radarDoor';
import { cx } from '@/lib/cx';
import styles from './DoorChip.module.css';
import { ACCESS } from './indexMeta';

/**
 * How you get in, as one of two stickers: open to everyone, or through an
 * application. The research grades doors on four steps, but Radar only
 * lists the two an artist can act on, so the other steps draw nothing.
 * `compact` drops the words on a phone, where the icon and colour carry it.
 */
export function DoorChip({ door, size = 'sm', compact }: { door: Door; size?: 'sm' | 'md'; compact?: boolean }) {
  const access = door === 4 ? ACCESS.everyone : door === 3 ? ACCESS.apply : null;
  if (!access) return null;
  return (
    <span className={cx(styles.chip, styles[access.tone], size === 'md' && styles.md, compact && styles.compact)} title={access.hint}>
      <MaterialIcon name={access.icon} size={size === 'md' ? 14 : 12} />
      <span className={styles.label}>{access.label}</span>
    </span>
  );
}
