import { MaterialIcon } from '@/components/shared/MaterialIcon';
import { cx } from '@/lib/cx';
import styles from './PreviewDock.module.css';
import { PREVIEW_MODES, setPreviewMode, usePreviewMode, type PreviewMode } from './previewStore';

const LABEL: Record<PreviewMode, { name: string; icon: string }> = {
  icons: { name: 'Icons', icon: 'image' },
  lettering: { name: 'Lettering', icon: 'title' },
};

/**
 * The switch between the two kinds of preview square (previewStore), while
 * they are being compared. It is a test control, not part of the tool, so
 * it is not in any list's filters: it floats over every screen of the
 * window, in one corner. Temporary; it goes when one of the two does.
 */
export function PreviewDock({ className }: { className?: string }) {
  const preview = usePreviewMode();
  return (
    <div className={cx(styles.dock, className)} role="group" aria-label="Preview style (test)">
      <span className={styles.tag}>test</span>
      {PREVIEW_MODES.map((m) => (
        <button
          key={m}
          type="button"
          className={cx(styles.btn, preview === m && styles.on)}
          onClick={() => setPreviewMode(m)}
          aria-pressed={preview === m}
          aria-label={`${LABEL[m].name} previews`}
          title={`${LABEL[m].name} previews`}
        >
          <MaterialIcon name={LABEL[m].icon} size={16} />
        </button>
      ))}
    </div>
  );
}
