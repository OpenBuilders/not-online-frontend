import type { LayoutOut } from '../LayoutSwitch';

/**
 * PARKED: nothing calls this at the moment. The layout switch can still
 * carry a way out to Google Maps (LayoutSwitch's `out`), and this builds
 * it, but ten places per link was too few to be worth a button.
 *
 * Google Maps has no link that drops an arbitrary set of pins: a link can
 * only describe a route, of a start, an end and at most eight stops in
 * between. So "everything in this filter, on the map" is honest only up to
 * ten places; past that the link says it is ten of however many.
 */
export const ROUTE_MAX = 10;

const MAPS = 'https://www.google.com/maps';

/** One route through the named places, in the order given. */
export function routeUrl(stops: string[]): string {
  const list = stops.slice(0, ROUTE_MAX);
  const params = new URLSearchParams({ api: '1', origin: list[0], destination: list[list.length - 1], travelmode: 'walking' });
  if (list.length > 2) params.set('waypoints', list.slice(1, -1).join('|'));
  return `${MAPS}/dir/?${params.toString()}`;
}

/**
 * The current list as the layout switch's way out to Google Maps: every
 * place when there are ten or fewer, the first ten otherwise. `null` is a
 * list with no city chosen, where a route would cross the world: the link
 * stays in place, dimmed, and says what it is waiting for.
 */
export function mapsOut(stops: string[] | null): LayoutOut {
  const base = { label: 'Maps', icon: 'map' };
  if (!stops) return { ...base, href: null, title: 'Choose a city to open its places in Google Maps' };
  // The same venue twice (two shows in one building) is one stop.
  const unique = [...new Set(stops)];
  if (unique.length === 0) return { ...base, href: null, title: 'Nothing here to put on a map' };
  if (unique.length === 1) {
    return { ...base, href: `${MAPS}/search/?${new URLSearchParams({ api: '1', query: unique[0] }).toString()}`, title: 'Opens it in Google Maps' };
  }
  const all = unique.length <= ROUTE_MAX;
  return {
    ...base,
    href: routeUrl(unique),
    badge: all ? String(unique.length) : `${ROUTE_MAX} of ${unique.length}`,
    title: all
      ? `Opens all ${unique.length} in Google Maps as one route`
      : `Google Maps takes ${ROUTE_MAX} places in one link: this opens the first ${ROUTE_MAX} of ${unique.length}. Narrow the list to choose which.`,
  };
}
