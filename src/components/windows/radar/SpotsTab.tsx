import { useMemo, useState } from 'react';
import { MaterialIcon } from '@/components/shared/MaterialIcon';
import { SiteSelect } from '@/components/shared/SiteSelect';
import { isLive } from '@/data/radar';
import { SPOT_TYPES, type Spot, type SpotType } from '@/data/spots';
import { useCatalogue } from './catalogue';
import { Flag } from './Flag';
import { SPOT_ABOUT } from './kindAbout';
import { KindSegments, type Segment } from './KindSegments';
import { LayoutSwitch, type LayoutOption } from './LayoutSwitch';
import { readLayout, writeLayout } from './layoutStore';
import { PickFeature } from './PickFeature';
import type { useFavourites } from './radarQuery';
import { SpotCard } from './SpotCard';
import { mapsUrl, spotWho } from './spotKit';
import styles from './SpotsTab.module.css';
import { typeIcon } from './typeIcon';

type Layout = 'cards' | 'kinds';
/** v2: By kind became the layout every list opens in, so v1's remembered "List" is left behind. */
const LAYOUT_KEY = 'nothing.radar.spotsLayout.v2';
const LAYOUTS: LayoutOption<Layout>[] = [
  { id: 'kinds', label: 'By kind', icon: 'category' },
  { id: 'cards', label: 'List', icon: 'view_agenda' },
];

/**
 * Spots, the second page of On radar: places people we trust actually go
 * to, when nothing is on. Open to everyone, guests included. Folded by
 * kind to begin with (KindSegments), or as cards; a city and a kind of
 * place narrow it. The heart saves a spot to Favourites; "Maps" hands the
 * pin to a real map.
 */
export function SpotsTab({ favourites }: { favourites: ReturnType<typeof useFavourites> }) {
  const { items, spots: all, spotCities } = useCatalogue();
  /** '' is everywhere. It opens on the city with the most spots. */
  const [city, setCity] = useState(spotCities[0]?.id ?? '');
  const [type, setType] = useState<SpotType | null>(null);
  const [layout, setLayout] = useState<Layout>(() => readLayout(LAYOUT_KEY, ['cards', 'kinds'], 'kinds'));
  const kinds = layout === 'kinds';

  const pickLayout = (next: Layout) => {
    setLayout(next);
    writeLayout(LAYOUT_KEY, next);
  };

  const inCity = useMemo(() => all.filter((s) => !city || s.cityId === city), [all, city]);
  // Our own picks still on or ahead lead here as they do in Events: for the city in view, or everywhere.
  const featured = useMemo(() => items.filter((i) => i.feature && isLive(i) && (!city || i.cityId === city)), [items, city]);
  const spots = useMemo(() => inCity.filter((s) => !type || s.type === type), [inCity, type]);
  const types = useMemo(
    () =>
      (Object.keys(SPOT_TYPES) as SpotType[])
        .map((t) => ({ t, n: inCity.filter((s) => s.type === t).length }))
        .filter((x) => x.n > 0),
    [inCity],
  );

  const switchCity = (id: string) => {
    setCity(id);
    setType(null);
  };

  // By kind: one segment per kind of place, a place as one line.
  const segments = useMemo<Segment[]>(
    () =>
      types.map(({ t }) => ({
        id: t,
        label: SPOT_TYPES[t].label,
        about: SPOT_ABOUT[t],
        icon: typeIcon(t),
        zoom: true,
        rows: inCity
          .filter((sp) => sp.type === t)
          .map((sp) => ({
            id: sp.id,
            title: sp.name,
            country: sp.country,
            // The city only where the list spans more than one, or there is no district to say.
            meta: [[sp.area, (!city || !sp.area) && sp.city].filter(Boolean).join(', '), spotWho(sp) && `by ${spotWho(sp)}`].filter(Boolean).join(' · '),
            note: sp.quote || undefined,
            href: mapsUrl(sp),
            action: 'Maps',
            detail: { kind: 'spot' as const, id: sp.id },
            checked: sp.checked,
          })),
      })),
    [types, inCity, city],
  );

  const spotCard = (s: Spot) => <SpotCard key={s.id} spot={s} saved={favourites.has(s.id)} onSave={() => favourites.toggle(s.id)} />;

  return (
    <div className={styles.page}>
      <div className={styles.filters}>
        <SiteSelect
          value={city}
          onChange={switchCity}
          ariaLabel="City"
          phoneIcon
          options={[
            { value: '', label: 'Everywhere', icon: <MaterialIcon name="public" size={15} /> },
            ...spotCities.map((c) => ({
              value: c.id,
              label: c.name,
              icon: <Flag country={c.country} />,
            })),
          ]}
        />
        {/* By kind, the segments are the kind filter. */}
        {!kinds && (
          <SiteSelect
            value={type ?? ''}
            onChange={(v) => setType((v || null) as SpotType | null)}
            ariaLabel="Kind of place"
            phoneIcon
            active={Boolean(type)}
            options={[
              { value: '', label: 'Every kind', icon: <MaterialIcon name="apps" size={15} /> },
              ...types.map(({ t, n }) => ({
                value: t,
                label: `${SPOT_TYPES[t].label} · ${n}`,
                icon: <MaterialIcon name={SPOT_TYPES[t].icon} size={15} />,
              })),
            ]}
          />
        )}
        {/* Pinned to the far end, so it stays put while the kind filter comes and goes. */}
        <LayoutSwitch className={styles.end} options={LAYOUTS} value={layout} onChange={pickLayout} />
      </div>

      {featured.map((item) => (
        <PickFeature key={item.id} item={item} />
      ))}

      {kinds && <KindSegments key={city} segments={segments} favourites={favourites} />}

      {!kinds &&
        (spots.length === 0 ? (
          <p className={styles.empty}>Nothing of that kind here yet.</p>
        ) : (
          <ol className={styles.feed}>{spots.map(spotCard)}</ol>
        ))}

    </div>
  );
}
