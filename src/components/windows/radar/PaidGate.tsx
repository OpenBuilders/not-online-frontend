import type { ReactNode } from 'react';
import { AeroButton } from '@/components/shared/AeroButton';
import { MaterialIcon } from '@/components/shared/MaterialIcon';
import styles from './PaidGate.module.css';

interface PaidGateProps {
  /** What is behind it, drawn blurred and out of reach. */
  children: ReactNode;
  /** The lock's own words, e.g. "Open calls are a patron thing". */
  label: string;
  /** Opens the window's one join CTA (the same ring the media kit uses). */
  onJoin: () => void;
}

/**
 * The guest's view of something patrons get: the real thing, blurred so it
 * is plainly there but unreadable, with one lock button on it. The button
 * does not explain anything itself — it opens the same "is a patron thing"
 * ring as every other locked feature on the desktop, so there is one way
 * of being asked to join, not one per tool.
 */
export function PaidGate({ children, label, onJoin }: PaidGateProps) {
  return (
    <div className={styles.gate}>
      <div className={styles.behind} inert aria-hidden="true">
        {children}
      </div>
      <button type="button" className={styles.scrim} onClick={onJoin} tabIndex={-1} aria-hidden="true" />
      {/* Centred by a wrapper: the button's own press effect moves it with a transform. */}
      <div className={styles.lockWrap}>
        <AeroButton variant="pink" className={styles.lock} onClick={onJoin}>
          <MaterialIcon name="lock" size={16} />
          {label}
        </AeroButton>
      </div>
    </div>
  );
}
