import { useMemo, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getRadar } from '@/api/radar';
import { AeroButton } from '@/components/shared/AeroButton';
import { MaterialIcon } from '@/components/shared/MaterialIcon';
import { cx } from '@/lib/cx';
import { buildCatalogue, CatalogueContext } from './catalogue';
import styles from './RadarData.module.css';

/** How long the records are taken as fresh; after it, opening or coming back to the window asks again. */
const FRESH_FOR = 5 * 60_000;

/**
 * Loads Radar's records (getRadar, @/api/radar) and hands them to the
 * window as a catalogue. The window under it is drawn only once they are
 * in, so nothing in it has to ask "is it loaded yet".
 *
 * The cache is the app's one query client: a second opening of the window
 * shows what it had at once and checks for news behind it. A check that
 * fails leaves what is on screen where it is; only a first load that fails
 * gets the "did not load" screen, with the way to try again.
 */
export function RadarData({ children }: { children: ReactNode }) {
  const { data, isError, isFetching, refetch } = useQuery({ queryKey: ['radar'], queryFn: getRadar, staleTime: FRESH_FOR });
  const catalogue = useMemo(() => (data ? buildCatalogue(data) : null), [data]);

  if (catalogue) return <CatalogueContext value={catalogue}>{children}</CatalogueContext>;

  if (isError) {
    return (
      <div className={styles.state} role="alert">
        <MaterialIcon name="radar" size={30} />
        <p className={styles.title}>The radar did not load</p>
        <p className={styles.body}>Check your connection and try again.</p>
        <AeroButton size="sm" className={styles.retry} onClick={() => void refetch()} disabled={isFetching} aria-busy={isFetching}>
          {isFetching ? 'Trying…' : 'Try again'}
        </AeroButton>
      </div>
    );
  }

  return (
    <div className={cx(styles.state, styles.loading)} role="status">
      <span className={styles.spinner} aria-hidden="true" />
      <p className={styles.body}>Reading the radar…</p>
    </div>
  );
}
