import { useCallback, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getRadarFavourites, setRadarFavourite, type RadarFavourites } from '@/api/radar';
import { daysUntil, isLive, isOnNow, keyDate, type RadarGroup, type RadarItem, type RadarType } from '@/data/radar';

export type Scope = 'global' | 'local';
export type SortKey = 'soonest' | 'biggest' | 'az';

export interface RadarQuery {
  group: RadarGroup;
  scope: Scope;
  /** The city the local scope looks at: one of the cities with a map. */
  city: string;
  sort: SortKey;
  /** null is every type in the group. */
  type: RadarType | null;
  notPickOnly: boolean;
}

export const DEFAULT_QUERY: RadarQuery = {
  group: 'event',
  scope: 'global',
  city: 'london',
  sort: 'soonest',
  type: null,
  notPickOnly: false,
};

const TIER = { A: 3, B: 2, C: 1 } as const;

/**
 * Everything the controls describe, as one filtered, sorted list of the
 * catalogue's listings (`items`). Every
 * view — grid, map, feed — reads from this, so switching between them
 * never changes what you are looking at, only how.
 */
export function runQuery(q: RadarQuery, items: RadarItem[]): RadarItem[] {
  const list = items.filter(
    (i) =>
      i.group === q.group &&
      isLive(i) &&
      (q.scope === 'global' || i.cityId === q.city) &&
      (!q.type || i.type === q.type) &&
      (!q.notPickOnly || i.pick),
  );
  const by: Record<SortKey, (a: RadarItem, b: RadarItem) => number> = {
    soonest: (a, b) => keyDate(a).localeCompare(keyDate(b)) || a.title.localeCompare(b.title),
    // The weight of the organiser in its field, from the Index; unknown organisers last.
    biggest: (a, b) => (b.tier ? TIER[b.tier] : 0) - (a.tier ? TIER[a.tier] : 0) || keyDate(a).localeCompare(keyDate(b)),
    az: (a, b) => a.title.localeCompare(b.title),
  };
  return list.sort(by[q.sort]);
}

/** Nothing narrowed yet: the state a section opens in. */
export const isPristine = (q: RadarQuery) => q.scope === 'global' && !q.type && !q.notPickOnly && q.sort === 'soonest';

// ---- shelves ------------------------------------------------------------------

export interface Shelf {
  id: string;
  title: string;
  hint: string;
  items: RadarItem[];
}

/** The shelf a list opens on, unfolded; the others start as headings (Shelves). */
export const LEAD_SHELF: Record<RadarGroup, string> = { event: 'last', call: 'closing' };

/** A shelf is two rows on a desktop and shows all of itself; the full list under it has the rest. */
const SHELF_SIZE = 4;
const MONTH = 30;

/**
 * The way into a long list: a few short, opinionated rows that each answer
 * a question someone actually has ("what do I have to see before it
 * closes?"), so the first thing a section offers is a reason to look, not
 * 242 cards. A shelf with fewer than two things on it does not show.
 */
export function shelvesFor(group: RadarGroup, items: RadarItem[]): Shelf[] {
  const picks = { id: 'picks', title: 'NOT picks', hint: 'Organisations we stand behind', items: items.filter((i) => i.pick) };
  const shelves: Shelf[] =
    group === 'event'
      ? [
          picks,
          {
            id: 'last',
            title: 'Last chance',
            hint: 'Closing within a month',
            items: items
              .filter((i) => isOnNow(i) && i.type !== 'auction' && !!i.end && daysUntil(i.end) <= MONTH)
              .sort((a, b) => (a.end ?? '').localeCompare(b.end ?? '')),
          },
          {
            id: 'next',
            title: 'Opening soon',
            hint: 'In the next 30 days',
            items: items.filter((i) => !isOnNow(i) && i.type !== 'auction' && !!i.start && daysUntil(i.start) <= MONTH),
          },
        ]
      : [
          {
            id: 'closing',
            title: 'Closing soon',
            hint: 'Deadline within a month',
            items: items.filter((i) => !!i.deadline && daysUntil(i.deadline) <= MONTH),
          },
          { id: 'free', title: 'Free to enter', hint: 'No application fee', items: items.filter((i) => i.fee === 'free') },
          { id: 'rolling', title: 'Any time', hint: 'No deadline, apply when ready', items: items.filter((i) => !i.deadline) },
          picks,
        ];
  return shelves.filter((s) => s.items.length >= 2).map((s) => ({ ...s, items: s.items.slice(0, SHELF_SIZE) }));
}

// ---- favourites -------------------------------------------------------------

const EMPTY_FAVOURITES: RadarFavourites = { ids: [] };

/**
 * Saved items are tied to a signed-in person and loaded from the API. The
 * browser keeps only React Query's short-lived response cache.
 */
export function useFavourites(ownerEmail: string | null) {
  const queryClient = useQueryClient();
  const queryKey = useMemo(() => ['radar', 'favourites', ownerEmail] as const, [ownerEmail]);
  const query = useQuery({
    queryKey,
    queryFn: getRadarFavourites,
    enabled: Boolean(ownerEmail),
  });
  const ids = query.data?.ids ?? EMPTY_FAVOURITES.ids;
  const toggle = useCallback((id: string) => {
    if (!ownerEmail) return;
    const previous = ids;
    const saved = !previous.includes(id);
    const next = saved ? [id, ...previous] : previous.filter((current) => current !== id);
    queryClient.setQueryData<RadarFavourites>(queryKey, { ids: next });
    void setRadarFavourite(id, saved)
      .then(() => queryClient.invalidateQueries({ queryKey }))
      .catch(() => {
        queryClient.setQueryData<RadarFavourites>(queryKey, { ids: previous });
      });
  }, [ids, ownerEmail, queryClient, queryKey]);

  const set = useMemo(() => new Set(ids), [ids]);
  return { ids, has: (id: string) => set.has(id), toggle };
}

// ---- dates --------------------------------------------------------------------

/** "17.01.27": the one way a date is written anywhere in Radar. */
export const numDate = (iso: string) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(2, 4)}`;

/** "10–17.12.26", "28.11–04.12.26", "28.11.26–04.01.27": what both ends share is said once, at the end. */
export function numSpan(start: string, end: string | null): string {
  if (!end || end === start) return numDate(start);
  if (start.slice(0, 7) === end.slice(0, 7)) return `${start.slice(8, 10)}–${numDate(end)}`;
  if (start.slice(0, 4) === end.slice(0, 4)) return `${start.slice(8, 10)}.${start.slice(5, 7)}–${numDate(end)}`;
  return `${numDate(start)}–${numDate(end)}`;
}

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dayMon = (iso: string) => `${Number(iso.slice(8, 10))} ${MON[Number(iso.slice(5, 7)) - 1]}`;

/**
 * A run of dates with the month as a word, for the banner (PickFeature),
 * where the date is a headline and not a field: "10–17 Dec", "28 Nov – 4
 * Dec", "10 Dec". The year is said only when the run crosses into another
 * one ("28 Dec 26 – 4 Jan 27"): a banner is for what is on now or next.
 */
export function wordSpan(start: string, end: string | null): string {
  if (!end || end === start) return dayMon(start);
  if (start.slice(0, 7) === end.slice(0, 7)) return `${Number(start.slice(8, 10))}–${dayMon(end)}`;
  if (start.slice(0, 4) === end.slice(0, 4)) return `${dayMon(start)} – ${dayMon(end)}`;
  return `${dayMon(start)} ${start.slice(2, 4)} – ${dayMon(end)} ${end.slice(2, 4)}`;
}

/** How long is left, in words: "today", "tomorrow", "in 12 days". */
export const inDays = (n: number) => (n === 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`);

export interface DateInfo {
  /** What the date is: the day something on now ends, or the day a call closes. Empty for a plain run of dates. */
  lead: '' | 'until' | 'closes';
  text: string;
  /** Follows the usual calendar; not announced yet. */
  estimated: boolean;
  /** A call with two weeks or less to go. */
  urgent: boolean;
  /** "in 12 days", for a deadline within two months. */
  left: string;
}

/** A listing's date, in the terms that matter for it (DateBadge draws it). */
export function dateInfo(item: RadarItem): DateInfo | null {
  const estimated = item.status === 'estimated';
  if (item.group === 'call') {
    if (!item.deadline) return { lead: '', text: 'any time', estimated: false, urgent: false, left: '' };
    const n = daysUntil(item.deadline);
    return { lead: 'closes', text: numDate(item.deadline), estimated, urgent: n >= 0 && n <= 14, left: n >= 0 && n <= 60 ? inDays(n) : '' };
  }
  if (!item.start) return null;
  if (isOnNow(item) && item.end) return { lead: 'until', text: numDate(item.end), estimated, urgent: false, left: '' };
  return { lead: '', text: numSpan(item.start, item.end), estimated, urgent: false, left: '' };
}

/** The same date as one line of plain words. */
export function whenLine(item: RadarItem): string {
  const d = dateInfo(item);
  if (!d) return '';
  return [[d.lead, d.text].filter(Boolean).join(' '), d.left].filter(Boolean).join(' · ');
}

/** A call's fee as words: the data says "free", "unknown" or an amount, and "fee free" is not a phrase. */
export function feeLine(fee: string): string {
  if (fee === 'free') return 'no fee';
  if (fee === 'unknown') return 'fee not stated';
  if (fee.startsWith('paid')) return 'fee, amount not stated';
  return `fee ${fee}`;
}

/** Where, in one short line: the city first (it survives a cut), then the venue. */
export const placeLine = (item: RadarItem) =>
  item.precision === 'none' ? 'Online' : [item.city, item.venue || item.inst].filter(Boolean).join(' · ');
