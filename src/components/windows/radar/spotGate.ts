import type { Spot } from '@/data/spots';

/** How many places of one kind, in one city, a guest sees. */
export const GUEST_SPOTS_PER_KIND = 2;

/**
 * What a guest sees of Spots: a taste of every city and every kind of
 * place, not the list. In each city the first few places of each kind are
 * open (ours before the rest, then in the list's own order) and the others
 * are counted but not shown. A place is open or it is not, whichever city
 * or layout it is looked at through.
 *
 * This is the rule as the interface draws it. The records are still in the
 * data a guest's browser loads; once they come from the API, the server
 * applies the same rule and sends a guest only the open ones and the counts.
 */
export function openToGuests(spots: Spot[]): Set<string> {
  const taken = new Map<string, number>();
  const open = new Set<string>();
  [...spots]
    .sort((a, b) => Number(b.pick) - Number(a.pick))
    .forEach((s) => {
      const shelf = `${s.cityId}/${s.type}`;
      const n = taken.get(shelf) ?? 0;
      if (n < GUEST_SPOTS_PER_KIND) open.add(s.id);
      taken.set(shelf, n + 1);
    });
  return open;
}
