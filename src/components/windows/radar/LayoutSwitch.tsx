import { MaterialIcon } from '@/components/shared/MaterialIcon';
import { cx } from '@/lib/cx';
import styles from './LayoutSwitch.module.css';

export interface LayoutOption<T extends string> {
  id: T;
  label: string;
  icon: string;
}

/** A way of looking at the list that lives outside the app: a link, not a layout. */
export interface LayoutOut {
  label: string;
  icon: string;
  /** null while it cannot open anything yet; `title` then says why. */
  href: string | null;
  title: string;
  /** How much of the list it carries: "7", or "10 of 86". */
  badge?: string;
}

/**
 * How a list is looked at: By kind, List, By date, and, past a thin rule,
 * the same list out in Google Maps. On a phone each choice is its icon. One control for all of it, so the far
 * end of the filters holds a single thing. The same switch in Events and
 * in Spots.
 */
export function LayoutSwitch<T extends string>({
  options,
  value,
  onChange,
  out,
  className,
}: {
  options: LayoutOption<T>[];
  value: T;
  onChange: (id: T) => void;
  out?: LayoutOut;
  className?: string;
}) {
  const outInner = out && (
    <>
      <span className={styles.ico}>
        <MaterialIcon name={out.icon} size={15} />
      </span>
      {out.label}
      {out.badge && <span className={styles.badge}>{out.badge}</span>}
      <MaterialIcon name="arrow_outward" size={12} />
    </>
  );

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
      {out && <span className={styles.rule} aria-hidden="true" />}
      {out &&
        (out.href ? (
          <a className={cx(styles.btn, styles.out)} href={out.href} target="_blank" rel="noreferrer" title={out.title}>
            {outInner}
          </a>
        ) : (
          // Not `disabled`: it stays reachable, so its hint can be read.
          <button type="button" className={cx(styles.btn, styles.out, styles.waiting)} aria-disabled="true" title={out.title}>
            {outInner}
          </button>
        ))}
    </div>
  );
}
