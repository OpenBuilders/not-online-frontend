import type { RadarItem } from '@/data/radar';
import { regionOf, type RegionId } from './regions';

export interface StripPick {
  region: RegionId | null;
  city: string | null;
}
export const NO_PICK: StripPick = { region: null, city: null };

/** What the strip narrows the list to: a region, then a city inside it. */
export function applyStripPick(items: RadarItem[], pick: StripPick): RadarItem[] {
  if (!pick.region) return items;
  return items.filter(
    (i) => i.lat !== null && i.lng !== null && regionOf(i.lat, i.lng)?.id === pick.region && (!pick.city || i.cityId === pick.city),
  );
}
