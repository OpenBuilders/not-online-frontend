import { createContext, useContext } from 'react';
import type { RadarData, RadarItem, Spot } from '@/api/radar';

/** A city with listings in it, placed at the middle of its pins. */
export interface RadarCity {
  id: string;
  name: string;
  country: string;
  lat: number;
  lng: number;
  count: number;
}

/** A city with spots in it. */
export interface SpotCity {
  id: string;
  name: string;
  country: string;
  count: number;
}

/**
 * The records as the window reads them: the two lists as they came
 * (RadarData), and what is worked out from them once per load, the
 * look-ups by id and the cities. Everything under RadarWindow reads this
 * through `useCatalogue()` and nothing reads a data file.
 */
export interface Catalogue {
  items: RadarItem[];
  spots: Spot[];
  itemById: Record<string, RadarItem | undefined>;
  spotById: Record<string, Spot | undefined>;
  /** Every city with a placed listing, busiest first. */
  cities: RadarCity[];
  cityById: Record<string, RadarCity | undefined>;
  /** The cities with spots, busiest first. */
  spotCities: SpotCity[];
}

/**
 * A city sits at the middle of its pins, and is named as the listing whose
 * own city it is names it: places inside a mapped city share its id (Riehen
 * is Basel), so the first listing is not always the one to ask.
 */
function citiesOf(items: RadarItem[]): RadarCity[] {
  const by = new Map<string, RadarItem[]>();
  items.forEach((i) => i.lat !== null && by.set(i.cityId, [...(by.get(i.cityId) ?? []), i]));
  return [...by.entries()]
    .map(([id, list]) => {
      const placed = list.filter((i) => i.lat !== null && i.lng !== null);
      const home = list.find((i) => i.city.toLowerCase().replace(/[^a-z]+/g, '-') === id) ?? list[0];
      return {
        id,
        name: home.city,
        country: home.country,
        lat: placed.reduce((s, i) => s + i.lat!, 0) / placed.length,
        lng: placed.reduce((s, i) => s + i.lng!, 0) / placed.length,
        count: list.length,
      };
    })
    .sort((a, b) => b.count - a.count);
}

function spotCitiesOf(spots: Spot[]): SpotCity[] {
  const by = new Map<string, SpotCity>();
  spots.forEach((s) => {
    const c = by.get(s.cityId) ?? { id: s.cityId, name: s.city, country: s.country, count: 0 };
    by.set(s.cityId, { ...c, count: c.count + 1 });
  });
  return [...by.values()].sort((a, b) => b.count - a.count);
}

export function buildCatalogue(data: RadarData): Catalogue {
  const cities = citiesOf(data.items);
  return {
    items: data.items,
    spots: data.spots,
    itemById: Object.fromEntries(data.items.map((i) => [i.id, i])),
    spotById: Object.fromEntries(data.spots.map((s) => [s.id, s])),
    cities,
    cityById: Object.fromEntries(cities.map((c) => [c.id, c])),
    spotCities: spotCitiesOf(data.spots),
  };
}

export const CatalogueContext = createContext<Catalogue | null>(null);

/** The loaded records. Only under <RadarData>, which draws nothing below it until they are in. */
export function useCatalogue(): Catalogue {
  const catalogue = useContext(CatalogueContext);
  if (!catalogue) throw new Error('useCatalogue() is read outside <RadarData>.');
  return catalogue;
}
