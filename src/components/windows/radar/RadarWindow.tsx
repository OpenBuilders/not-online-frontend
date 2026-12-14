import { useCallback, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { CircleJoinCta } from '@/components/cta/CircleJoinCta';
import { AeroButton } from '@/components/shared/AeroButton';
import { MaterialIcon } from '@/components/shared/MaterialIcon';
import { SiteSelect, type SiteSelectOption } from '@/components/shared/SiteSelect';
import { CALL_TYPES, EVENT_TYPES, MAPPED_CITY_IDS, TYPE_ICON, type RadarItem, type RadarType } from '@/data/radar';
import { cx } from '@/lib/cx';
import { useAppState } from '@/state/AppStateContext';
import { useCatalogue } from './catalogue';
import { DateBadge } from './DateBadge';
import { DetailSheet } from './DetailSheet';
import { FeedView } from './FeedView';
import { Flag } from './Flag';
import { FoldHead } from './FoldHead';
import { GridView } from './GridView';
import grid from './GridView.module.css';
import { KindSegments, type Segment } from './KindSegments';
import { LayoutSwitch, type LayoutOption } from './LayoutSwitch';
import { readLayout, writeLayout } from './layoutStore';
import { PageInfo } from './PageInfo';
import { PaidGate } from './PaidGate';
import { PickFeature } from './PickFeature';
import { TYPE_ABOUT } from './kindAbout';
import { RadarData } from './RadarData';
import { RadarCard } from './RadarCard';
import { ShareSpotForm } from './ShareSpotForm';
import { Shelves } from './Shelves';
import { SpotCard } from './SpotCard';
import { SpotsTab } from './SpotsTab';
import {
  DEFAULT_QUERY,
  isPristine,
  LEAD_SHELF,
  placeLine,
  runQuery,
  shelvesFor,
  useFavourites,
  type RadarQuery,
  type SortKey,
} from './radarQuery';
import styles from './RadarWindow.module.css';
import { isFullSizeIcon, typeIcon } from './typeIcon';
import { useFootSlot } from './useFootSlot';
import { useIsPhone } from './useIsPhone';

type Section = 'on' | 'favourites';
type Page = 'events' | 'spots' | 'calls';

const SECTIONS: { id: Section; label: string; icon: string }[] = [
  { id: 'on', label: 'On radar', icon: 'explore' },
  { id: 'favourites', label: 'Favourites', icon: 'favorite' },
];

/**
 * On radar has three pages, three answers to "what is there for me right
 * now": what is showing (dated), where artists actually go (undated,
 * personal), and what you can enter this round (calls with a deadline).
 * They are told apart rather than merged.
 */
const PAGES: { id: Page; label: string; hint: string }[] = [
  { id: 'events', label: 'Events', hint: 'Shows, fairs and biennials' },
  { id: 'spots', label: 'Spots', hint: 'Places artists actually go to' },
  { id: 'calls', label: 'Apply', hint: 'Calls, residencies and grants' },
];

/** Presentational switch for the member-only place proposal. */
const SHARE_SPOT_ENABLED = true;

/**
 * How a listing is laid out. By kind first: it is the layout every list
 * opens in.
 * (v2: By kind became the default, so v1's remembered "List" is left behind.)
 */
type Layout = 'list' | 'kind' | 'date';
const LAYOUT_KEY = 'nothing.radar.eventsLayout.v2';
const LAYOUTS: LayoutOption<Layout>[] = [
  { id: 'kind', label: 'By kind', icon: 'category' },
  { id: 'list', label: 'List', icon: 'view_agenda' },
  { id: 'date', label: 'By date', icon: 'calendar_month' },
];

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** A listing as one line of a by-kind segment: its name, then its date, its flag and where. */
const toRow = (i: RadarItem) => ({
  id: i.id,
  title: i.title,
  country: i.precision === 'none' ? '' : i.country,
  badge: <DateBadge item={i} />,
  meta: placeLine(i),
  href: i.url,
  action: i.group === 'call' ? 'Apply' : 'Open',
  detail: { kind: 'item' as const, id: i.id },
  pick: i.pick,
});

const SORTS: SiteSelectOption[] = [
  { value: 'soonest' satisfies SortKey, label: 'Soonest first', icon: <MaterialIcon name="schedule" size={15} /> },
  { value: 'biggest' satisfies SortKey, label: 'Biggest names first', icon: <MaterialIcon name="star" size={15} /> },
  { value: 'az' satisfies SortKey, label: 'A to Z', icon: <MaterialIcon name="sort_by_alpha" size={15} /> },
];

/**
 * Nothing Radar: what is on, and what is open.
 *
 * Built from scratch rather than ported from Tools.html's buildListWindow()
 * (2037-2254) — that was a single filtered list of opportunities, and this
 * splits the field into its two real halves (going, applying), knows where
 * you are, and knows who stands behind what. The original's vocabulary is
 * kept: "NOT pick" and the vibe chips come from it.
 *
 * On radar is the main section, in three pages (PAGES): events, spots
 * and the calls you can apply to now. The same filtered list can be read
 * three ways: folded by kind, as cards, or down a calendar. As cards, the
 * two dated pages open on a few short shelves before the full list,
 * because 242 cards at once is a wall, not an invitation; every shelf,
 * the full list and every month folds away from its heading (FoldHead),
 * and a page opens with one of them unfolded: the most urgent shelf, or
 * the first section of the calendar.
 *
 * A guest sees every event and every call. Of Spots a guest sees a taste:
 * a couple of places of each kind in each city, and how many more there
 * are (spotGate.ts). Keeping is for members too: Favourites shows blurred
 * behind a lock, and a guest's heart opens the desktop's one join CTA, the
 * same ring the media kit uses. (Sharing a place is for members as well,
 * because a tip comes from someone we know.)
 *
 * The rail is icons until it is pointed at, and opening it narrows the
 * list beside it, as the media kit's does. The
 * page that is open carries an "i" on its tab (beside the tabs on a
 * phone): what is in the page and how to work with it (PageInfo.tsx).
 *
 * The records come from one place (RadarData, over @/api/radar): the
 * window is drawn once they are in and reads them as `useCatalogue()`.
 */
export function RadarWindow() {
  return (
    <RadarData>
      <Radar />
    </RadarData>
  );
}

function Radar() {
  const { state } = useAppState();
  const catalogue = useCatalogue();
  const logged = state.logged;
  const phone = useIsPhone();
  /** On a phone, the desktop's close bar (HomeBar), where it offers a place beside its cross. */
  const footBar = useFootSlot();
  const footSlot = phone ? footBar : null;
  const [section, setSection] = useState<Section>('on');
  /** The page of On radar last looked at; it is kept while another section is open. */
  const [onPage, setOnPage] = useState<Page>('events');
  const [layout, setLayout] = useState<Layout>(() => readLayout(LAYOUT_KEY, ['list', 'kind', 'date'], 'kind'));
  const [query, setQuery] = useState<RadarQuery>(DEFAULT_QUERY);
  const favourites = useFavourites(logged ? state.email : null);
  /** What floats over the list: the "Share a place" form, or what the open page is about. One at a time. */
  const [panel, setPanel] = useState<'share' | 'info' | null>(null);
  /** The full list under the shelves, once folded or unfolded by hand; until then it follows the rule (allOpen). */
  const [allToggled, setAllToggled] = useState<boolean | null>(null);
  const sharing = panel === 'share';
  const closePanel = useCallback(() => setPanel(null), []);
  /** The join CTA, when something locked asked for it. One instance, at the window's root. */
  const [cta, setCta] = useState<{ title: string; sub: string } | null>(null);
  const join = useCallback(
    (title: string, sub: string) => setCta({ title, sub: `${sub} Move the light, pick your role.` }),
    [],
  );

  const joinSpots = useCallback(
    () => join('All spots are a Nothing Club thing', 'Every place in every city, from people we know.'),
    [join],
  );

  // A guest's heart opens the join CTA instead of saving to nowhere.
  const saves = useMemo<ReturnType<typeof useFavourites>>(
    () =>
      logged
        ? favourites
        : {
            ids: [],
            has: () => false,
            toggle: () => join('Favourites are a patron thing', 'Keep every show, call and spot you want in one place.'),
          },
    [logged, favourites, join],
  );

  const patch = (p: Partial<RadarQuery>) => setQuery((q) => ({ ...q, ...p }));
  const items = useMemo(() => runQuery(query, catalogue.items), [query, catalogue]);
  const everywhere = useMemo(() => runQuery({ ...query, scope: 'global' }, catalogue.items), [query, catalogue]);

  const types: RadarType[] = query.group === 'event' ? EVENT_TYPES : CALL_TYPES;
  const saved = useMemo(
    () => favourites.ids.map((id) => catalogue.itemById[id]).filter((i) => i !== undefined),
    [favourites.ids, catalogue],
  );
  const savedSpots = useMemo(() => catalogue.spots.filter((sp) => favourites.ids.includes(sp.id)), [favourites.ids, catalogue]);
  const page = section === 'on' ? onPage : null;
  const info = panel === 'info' && page !== null;
  const toggleInfo = () => setPanel((p) => (p === 'info' ? null : 'info'));
  const listing = page === 'events' || page === 'calls';
  // Picks with a poster of their own get the full row on top, and so stay out of the cards under it.
  const featured = useMemo(() => items.filter((i) => i.feature), [items]);
  const plain = useMemo(() => items.filter((i) => !i.feature), [items]);
  const shelves = useMemo(
    () =>
      shelvesFor(
        query.group,
        everywhere.filter((i) => !i.feature),
      ),
    [query.group, everywhere],
  );
  const opening = layout === 'list' && isPristine(query);
  // The list opens on one shelf; everything else, the full list included, is a heading until asked for.
  const allOpen = allToggled ?? shelves.length === 0;
  /** How many listings of each type the other filters leave, for the type list. */
  const typeCount = useMemo(() => {
    const count: Partial<Record<RadarType, number>> = {};
    runQuery({ ...query, type: null }, catalogue.items).forEach((i) => (count[i.type] = (count[i.type] ?? 0) + 1));
    return count;
  }, [query, catalogue]);
  const pickCount = useMemo(() => runQuery({ ...query, notPickOnly: true }, catalogue.items).length, [query, catalogue]);
  const segments = useMemo<Segment[]>(
    () => types.map((t) => ({ id: t, label: cap(t), about: TYPE_ABOUT[t], icon: typeIcon(t), zoom: !isFullSizeIcon(t), rows: items.filter((i) => i.type === t).map(toRow) })),
    [types, items],
  );

  const pickLayout = (next: Layout) => {
    setLayout(next);
    writeLayout(LAYOUT_KEY, next);
  };

  const openPage = (next: Page) => {
    setOnPage(next);
    setAllToggled(null);
    // The two dated pages share one query; each starts from its own kind of listing.
    if (next !== 'spots') patch({ group: next === 'events' ? 'event' : 'call', type: null, notPickOnly: false });
  };

  // Tips come from people we know: members only. On a desktop it is at the
  // foot of the rail, because it is the one thing here you give rather than
  // look at. On a phone it joins the desktop's pink close button at the foot
  // of the screen, so the two round buttons are centred as a pair; where the
  // desktop has no such bar, it takes the window's bottom right corner.
  const share = SHARE_SPOT_ENABLED && logged && (
    <AeroButton
      variant={sharing ? 'silver' : 'lime'}
      size="sm"
      className={footSlot ? styles.footShare : styles.railShare}
      onClick={() => setPanel((p) => (p === 'share' ? null : 'share'))}
      aria-expanded={sharing}
      aria-label={sharing ? 'Close Share a place' : 'Share a place'}
    >
      {/* On a phone a second cross beside the close button would read as a second way to close the window. */}
      <span className={styles.shareIcon}>
        <MaterialIcon name={sharing ? (phone ? 'keyboard_arrow_down' : 'close') : 'add_location_alt'} size={phone ? 20 : 16} />
      </span>
      {!footSlot && <span className={styles.railShareLabel}>{sharing ? 'Close' : 'Share a place'}</span>}
    </AeroButton>
  );

  return (
    <div className={styles.window}>
      <nav className={styles.rail} aria-label="Radar sections">
        {SECTIONS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={cx(styles.railItem, section === t.id && styles.on, t.id === 'favourites' && styles.railIconOnly)}
            onClick={() => {
              setSection(t.id);
              // What a page is about goes with the page.
              setPanel((p) => (p === 'info' ? null : p));
            }}
            aria-current={section === t.id}
            aria-label={t.label}
          >
            <MaterialIcon name={t.icon} size={18} />
            <span className={styles.railLabel}>{t.label}</span>
          </button>
        ))}
        {!footSlot && share}
      </nav>
      {footSlot && share && createPortal(share, footSlot)}

      {logged && sharing && (
        <div className={styles.sharePanel}>
          <ShareSpotForm onDone={closePanel} />
        </div>
      )}
      {info && <PageInfo page={page} onClose={closePanel} className={cx(styles.infoPanel, styles[`infoAt_${page}`])} />}

      <div className={styles.body}>
        {section === 'on' && (
          <div className={styles.controls}>
            {/* The section's pages, as the first and biggest choice. The open
                one carries the "i" that says what is in it; on a phone that
                button stands apart, after the tabs. `data-radar-info` keeps
                a press here from closing the panel as a press outside would. */}
            <div className={styles.groups} role="tablist" aria-label="What you are looking for" data-radar-info>
              {PAGES.map((g) => {
                const on = page === g.id;
                return (
                  <div key={g.id} role="presentation" className={cx(styles.group, on && styles.groupOn)}>
                    <button type="button" role="tab" aria-selected={on} className={styles.groupTab} onClick={() => openPage(g.id)}>
                      <span className={styles.groupLabel}>{g.label}</span>
                      <span className={styles.groupHint}>{g.hint}</span>
                    </button>
                    {on && (
                      <button
                        type="button"
                        className={styles.groupInfo}
                        onClick={toggleInfo}
                        aria-expanded={info}
                        aria-label={`About ${g.label}`}
                        title={`About ${g.label}`}
                      >
                        <MaterialIcon name="info" size={19} />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            <button
              type="button"
              className={styles.infoPhone}
              onClick={toggleInfo}
              aria-expanded={info}
              aria-label="About this page"
              data-radar-info
            >
              <MaterialIcon name="info" size={20} />
            </button>
          </div>
        )}

        {listing && (
          <>
            <div className={styles.filters}>
              {/* One list for where: everywhere, or one city. On a phone it is the flag alone. */}
              <SiteSelect
                value={query.scope === 'global' ? '' : query.city}
                onChange={(v) => patch(v ? { scope: 'local', city: v } : { scope: 'global' })}
                ariaLabel="Location"
                phoneIcon
                active={query.scope === 'local'}
                options={[
                  { value: '', label: 'Everywhere', icon: <MaterialIcon name="public" size={15} /> },
                  ...MAPPED_CITY_IDS.map((id) => ({
                    value: id,
                    label: catalogue.cityById[id]?.name ?? id,
                    icon: <Flag country={catalogue.cityById[id]?.country ?? ''} />,
                  })),
                ]}
              />

              {/* By kind, the segments are the type filter. */}
              {layout !== 'kind' && (
                <SiteSelect
                  value={query.type ?? ''}
                  onChange={(v) => patch({ type: (v || null) as RadarType | null })}
                  ariaLabel="Type"
                  phoneIcon
                  active={Boolean(query.type)}
                  options={[
                    { value: '', label: 'Every type', icon: <MaterialIcon name="apps" size={15} /> },
                    // Each with how many it holds where you are looking, as the kinds of place are in Spots.
                    ...types.map((t) => ({
                      value: t,
                      label: `${cap(t)} · ${typeCount[t] ?? 0}`,
                      icon: <MaterialIcon name={TYPE_ICON[t]} size={15} />,
                    })),
                  ]}
                />
              )}

              {/* Only the card list has an order to choose. */}
              {layout === 'list' && (
                <SiteSelect value={query.sort} onChange={(v) => patch({ sort: v as SortKey })} ariaLabel="Sort" phoneIcon options={SORTS} />
              )}

              {/* A filter for one thing is no filter: it shows once there are several picks to narrow to. */}
              {pickCount > 1 && (
                <button
                  type="button"
                  className={cx(styles.pickToggle, query.notPickOnly && styles.pickToggleOn)}
                  onClick={() => patch({ notPickOnly: !query.notPickOnly })}
                  aria-pressed={query.notPickOnly}
                >
                  <MaterialIcon name="verified" size={14} />
                  NOT picks only
                </button>
              )}

              {/* Pinned to the far end, so it stays put while the filters before it come and go. */}
              <LayoutSwitch className={styles.filtersEnd} options={LAYOUTS} value={layout} onChange={pickLayout} />
            </div>

            {featured.map((item) => (
              <PickFeature key={item.id} item={item} />
            ))}
            {opening && <Shelves key={query.group} shelves={shelves} lead={LEAD_SHELF[query.group]} favourites={saves} />}
            {/* The full list is a section like the shelves above it, and folds the same way. */}
            {opening && (
              <FoldHead
                title={query.group === 'event' ? 'All events' : 'All open calls'}
                hint={String(plain.length)}
                open={allOpen}
                onToggle={() => setAllToggled(!allOpen)}
              />
            )}
            {layout === 'list' && (allOpen || !opening) && (plain.length > 0 || featured.length === 0) && (
              <GridView items={plain} favourites={saves} query={query} />
            )}
            {layout === 'kind' && <KindSegments key={`${query.group}-${query.scope}-${query.city}`} segments={segments} favourites={saves} />}
            {layout === 'date' && <FeedView key={query.group} items={items} favourites={saves} query={query} />}
          </>
        )}

        {section === 'favourites' && (
          <header className={styles.pageHead}>
            <h2 className={styles.pageTitle}>Favourites</h2>
            <p className={styles.pageSub}>
              {logged ? 'Saved in this browser. Past dates drop off on their own.' : 'Every show, call and spot you want to keep, in one place.'}
            </p>
          </header>
        )}
        {section === 'favourites' &&
          (logged ? (
            <>
              {saved.length === 0 && savedSpots.length === 0 ? (
                <GridView items={[]} favourites={favourites} query={query} emptyKind="favourites" />
              ) : (
                // One grid for everything saved, so a show and a spot in the same row are the same size.
                <div className={grid.grid}>
                  {saved.map((item) => (
                    <RadarCard key={item.id} item={item} saved onToggleSave={() => favourites.toggle(item.id)} />
                  ))}
                  {savedSpots.map((sp) => (
                    <SpotCard key={sp.id} as="div" spot={sp} saved onSave={() => favourites.toggle(sp.id)} />
                  ))}
                </div>
              )}
            </>
          ) : (
            <PaidGate
              label="Favourites are a patron thing"
              onJoin={() => join('Favourites are a patron thing', 'Keep every show, call and spot you want in one place.')}
            >
              <GridView items={everywhere.slice(0, 6)} favourites={saves} query={query} />
            </PaidGate>
          ))}

        {page === 'spots' && <SpotsTab favourites={saves} onJoin={logged ? undefined : joinSpots} />}
      </div>

      <DetailSheet favourites={saves} />

      {cta && <CircleJoinCta title={cta.title} sub={cta.sub} onClose={() => setCta(null)} />}
    </div>
  );
}
