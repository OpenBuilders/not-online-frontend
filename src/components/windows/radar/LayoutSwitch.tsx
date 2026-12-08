import { MaterialIcon } from '@/components/shared/MaterialIcon';
import { cx } from '@/lib/cx';
import styles from './LayoutSwitch.module.css';

export interface LayoutOption<T extends string> {
  id: T;
  label: string;
  icon: string;
}

/**
 * How a list is looked at: By kind, List, or By date. On a phone each
 * choice is its icon. The same switch is used in Events and Spots.
 */
export function LayoutSwitch<T extends string>({
  options,
  value,
  onChange,
  className,
}: {
  options: LayoutOption<T>[];
  value: T;
  onChange: (id: T) => void;
  className?: string;
}) {
  return (
    <div className={cx(styles.layouts, className)} role="group" aria-label="Layout">
      {options.map((l) => (
        <button
          key={l.id}
          type="button"
          className={cx(styles.btn, value === l.id && styles.on)}
          onClick={() => onChange(l.id)}
          aria-pressed={value === l.id}
          title={l.label}
        >
          <span className={styles.ico}>
            <MaterialIcon name={l.icon} size={15} />
          </span>
          <span className={styles.word}>{l.label}</span>
        </button>
      ))}
    </div>
  );
}
