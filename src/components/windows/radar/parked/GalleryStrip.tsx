import { useMemo } from 'react';
import { MaterialIcon } from '@/components/shared/MaterialIcon';
import type { RadarItem } from '@/data/radar';
import { useCatalogue } from '../catalogue';
import { LocationStrip, type StripLabel } from './LocationStrip';
import { REGIONS, WORLD_RANGE, regionOf, type RegionId } from './regions';
import { NO_PICK, type StripPick } from './stripPick';
import styles from './GalleryStrip.module.css';

/**
 * The feed's way of saying where: the world as one strip with its three
 * regions under it; pick one and the strip becomes that region, with its
 * cities named; pick a city and the feed is only that city. A crumb trail
 * above walks back out.
 */
export function GalleryStrip({
  items,
  pick,
  onPick,
  tone,
}: {
  items: RadarItem[];
  pick: StripPick;
  onPick: (p: StripPick) => void;
  tone: 'lime' | 'pink';
}) {
  const { cityById } = useCatalogue();
  const placed = useMemo(() => items.filter((i): i is RadarItem & { lat: number; lng: number } => i.lat !== null && i.lng !== null), [items]);
  const region = REGIONS.find((r) => r.id === pick.region) ?? null;

  const view = useMemo(() => {
    if (!region) {
      const labels: StripLabel[] = REGIONS.map((r, i) => {
        // The boxes overlap a little (the Gulf); bands on the strip must not.
        const w = i > 0 ? Math.max(r.w, REGIONS[i - 1].e) : r.w;
        return { id: r.id, text: r.short, lng: (w + r.e) / 2, span: [w, r.e], count: placed.filter((p) => regionOf(p.lat, p.lng)?.id === r.id).length };
      });
      return { range: WORLD_RANGE, marks: placed.map((p) => ({ lng: p.lng, on: true })), labels };
    }
    const inside = placed.filter((p) => regionOf(p.lat, p.lng)?.id === region.id);
    const cities = new Map<string, { text: string; sum: number; n: number }>();
    inside.forEach((p) => {
      // A city's own name, not the first venue's town (Riehen is Basel).
      const c = cities.get(p.cityId) ?? { text: cityById[p.cityId]?.name ?? p.city, sum: 0, n: 0 };
      cities.set(p.cityId, { ...c, sum: c.sum + p.lng, n: c.n + 1 });
    });
    const labels: StripLabel[] = [...cities.entries()].map(([id, c]) => ({ id, text: c.text, lng: c.sum / c.n, count: c.n }));
    const pad = (region.e - region.w) * 0.03;
    return {
      range: [region.w - pad, region.e + pad] as [number, number],
      marks: inside.map((p) => ({ lng: p.lng, on: !pick.city || p.cityId === pick.city })),
      labels,
    };
  }, [placed, region, pick.city, cityById]);

  const cityName = pick.city ? view.labels.find((l) => l.id === pick.city)?.text : null;

  return (
    <section className={styles.wrap} aria-label="Where">
      <nav className={styles.crumbs} aria-label="Location">
        <button type="button" className={styles.crumb} onClick={() => onPick(NO_PICK)} aria-current={!region}>
          <MaterialIcon name="public" size={14} />
          World
        </button>
        {region && (
          <>
            <MaterialIcon name="chevron_right" size={14} className={styles.sep} />
            <button type="button" className={styles.crumb} onClick={() => onPick({ region: region.id, city: null })} aria-current={!pick.city}>
              {region.name}
            </button>
          </>
        )}
        {cityName && (
          <>
            <MaterialIcon name="chevron_right" size={14} className={styles.sep} />
            <span className={styles.crumb} aria-current="true">
              {cityName}
            </span>
          </>
        )}
        <span className={styles.hint}>{region ? 'Pick a city, or click any column' : 'Pick a region to see its cities'}</span>
      </nav>
      <LocationStrip
        marks={view.marks}
        range={view.range}
        labels={view.labels}
        selected={region ? pick.city : null}
        onSelect={(id) =>
          region
            ? onPick({ region: region.id, city: pick.city === id ? null : id })
            : onPick({ region: id as RegionId, city: null })
        }
        tone={tone}
        ariaLabel={region ? `Cities in ${region.name}, west to east` : 'Regions, west to east'}
      />
    </section>
  );
}
