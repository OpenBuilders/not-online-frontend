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
import { PaidGate } from './PaidGate';
import { PickFeature } from './PickFeature';
import type { useFavourites } from './radarQuery';
import { SpotCard } from './SpotCard';
import { openToGuests } from './spotGate';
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

/** How many locked cards stand, blurred, behind the lock in the card list. */
const BEHIND_LOCK = 6;

/**
 * Spots, the second page of On radar: places people we trust actually go
 * to, when nothing is on. Folded by kind to begin with (KindSegments), or
 * as cards; a city and a kind of place narrow it. The heart saves a spot
 * to Favourites; "Maps" hands the pin to a real map.
 *
 * A member sees all of it. A guest sees a taste (spotGate.ts): a couple of
 * places of each kind in each city, every count as it really is, and where
 * the rest would be, the way to join.
 */
export function SpotsTab({
  favourites,
  onJoin,
}: {
  favourites: ReturnType<typeof useFavourites>;
  /** Given for a guest: opens the join CTA from whatever stands for the locked places. */
  onJoin?: () => void;
}) {
  const { items, spots: all, spotCities } = useCatalogue();
  const guest = Boolean(onJoin);
  /** The places a guest can open; null for a member, who can open them all. */
  const openIds = useMemo(() => (guest ? openToGuests(all) : null), [guest, all]);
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

  const shown = useMemo(() => spots.filter((s) => !openIds || openIds.has(s.id)), [spots, openIds]);
  const held = useMemo(() => spots.filter((s) => openIds && !openIds.has(s.id)), [spots, openIds]);

  const switchCity = (id: string) => {
    setCity(id);
    setType(null);
  };

  // By kind: one segment per kind of place, a place as one line.
  const segments = useMemo<Segment[]>(
    () =>
      types.map(({ t, n }) => ({
        id: t,
        label: SPOT_TYPES[t].label,
        about: SPOT_ABOUT[t],
        icon: typeIcon(t),
        zoom: true,
        locked: openIds ? n - inCity.filter((sp) => sp.type === t && openIds.has(sp.id)).length : 0,
        rows: inCity
          .filter((sp) => sp.type === t && (!openIds || openIds.has(sp.id)))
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
    [types, inCity, city, openIds],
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

      {kinds && <KindSegments key={city} segments={segments} favourites={favourites} onLocked={onJoin} />}

      {!kinds &&
        (spots.length === 0 ? (
          <p className={styles.empty}>Nothing of that kind here yet.</p>
        ) : (
          <ol className={styles.feed}>{shown.map(spotCard)}</ol>
        ))}
      {/* The rest of the list, for a guest: a few of its cards blurred behind the lock, which says how many there are. */}
      {!kinds && onJoin && held.length > 0 && (
        <PaidGate label={`${held.length} more for Nothing Club members`} onJoin={onJoin}>
          <ol className={styles.feed}>{held.slice(0, BEHIND_LOCK).map(spotCard)}</ol>
        </PaidGate>
      )}
    </div>
  );
}
