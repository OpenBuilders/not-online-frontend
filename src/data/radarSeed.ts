import type { PickFeature, RadarData, RadarItem, Spot } from '@/api/radar';
import { RADAR_ITEMS as CATALOGUE } from '@/data/radarEvents';
import { OUR_ITEMS } from '@/data/radarOurs';
import type { SpotType } from '@/data/spots';
import { OUR_SPOTS } from '@/data/spotsOurs';

/**
 * Radar's records while there is no database: everything a table would
 * hold, kept in files and put together here into the one shape the app
 * reads (RadarData, @/api/radar). This is the seed for that database, and
 * the only module that touches the files. It is loaded as data, on demand,
 * by getRadar(); nothing else imports it.
 *
 * Listings: OUR_ITEMS (radarOurs.ts, by hand) first, then the generated
 * catalogue (radarEvents.ts). Spots: OUR_SPOTS (spotsOurs.ts, generated),
 * the team's own places from the "RADAR places" sheet and spaceheadtr's
 * shared Google Maps lists. Every place here has a real source; the
 * prototype's sample places, with their made-up recommenders, are gone.
 *
 * What a database would keep on the organiser, the place or the person is
 * a list beside the rows here (PICK_ORGANISERS, PICK_SPOTS, FEATURES,
 * PLACES, RECOMMENDERS) and is joined onto each record below, the way the
 * API is expected to return it.
 */

// ---- listings -----------------------------------------------------------------

/**
 * Organisers we stand behind, by name. On real institutions a NOT pick is a
 * public endorsement, so the list is written by hand, never inferred. It
 * starts with one: House Objets, where our own collaborative show is on.
 */
const PICK_ORGANISERS: string[] = ['House Objets'];

/** The picks that get the full row instead of a card, by listing id. */
const FEATURES: Record<string, PickFeature> = {
  'gift-of-nothing-2026-london': {
    image: 'https://not.ams3.cdn.digitaloceanspaces.com/tools/radar/gift-of-nothing.webp',
    kicker: 'Group exhibition · Galleria Objets x CULTOFNOT',
    address: '92 Brick Lane, London E1 6RL',
    about:
      'House Objets is a contemporary gallery and events space for work that crosses disciplines, bringing visual art into dialogue with sound and performance.',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=House%20Objets%2C%2092%20Brick%20Lane%2C%20London%20E1%206RL',
  },
};

const items: RadarItem[] = [...OUR_ITEMS, ...CATALOGUE].map((row) => ({
  ...row,
  pick: PICK_ORGANISERS.includes(row.inst),
  feature: FEATURES[row.id] ?? null,
}));

// ---- spots --------------------------------------------------------------------

/** Cities with spots: wider than the listings' own, which only has cities with events. */
const PLACES: Record<string, { name: string; country: string }> = {
  amsterdam: { name: 'Amsterdam', country: 'Netherlands' },
  antalya: { name: 'Antalya', country: 'Turkey' },
  athens: { name: 'Athens', country: 'Greece' },
  bali: { name: 'Bali', country: 'Indonesia' },
  bangkok: { name: 'Bangkok', country: 'Thailand' },
  barcelona: { name: 'Barcelona', country: 'Spain' },
  belgrade: { name: 'Belgrade', country: 'Serbia' },
  berlin: { name: 'Berlin', country: 'Germany' },
  cannes: { name: 'Cannes', country: 'France' },
  copenhagen: { name: 'Copenhagen', country: 'Denmark' },
  dublin: { name: 'Dublin', country: 'Ireland' },
  girona: { name: 'Girona', country: 'Spain' },
  istanbul: { name: 'Istanbul', country: 'Turkey' },
  lewes: { name: 'Lewes', country: 'UK' },
  london: { name: 'London', country: 'UK' },
  maastricht: { name: 'Maastricht', country: 'Netherlands' },
  malmo: { name: 'Malmö', country: 'Sweden' },
  naples: { name: 'Naples', country: 'Italy' },
  'new-york': { name: 'New York', country: 'USA' },
  nice: { name: 'Nice', country: 'France' },
  'novi-sad': { name: 'Novi Sad', country: 'Serbia' },
  paris: { name: 'Paris', country: 'France' },
  porto: { name: 'Porto', country: 'Portugal' },
  reims: { name: 'Reims', country: 'France' },
  rome: { name: 'Rome', country: 'Italy' },
  shanghai: { name: 'Shanghai', country: 'China' },
  stuttgart: { name: 'Stuttgart', country: 'Germany' },
  tallinn: { name: 'Tallinn', country: 'Estonia' },
  tbilisi: { name: 'Tbilisi', country: 'Georgia' },
  venice: { name: 'Venice', country: 'Italy' },
  verona: { name: 'Verona', country: 'Italy' },
  warsaw: { name: 'Warsaw', country: 'Poland' },
};

/** Who recommends places. A place names them by id (`by`); the record carries the name. */
const RECOMMENDERS: { id: string; name: string }[] = [
  // The sheet names nobody yet (by_name is empty), so its places go out as ours.
  { id: 'not', name: 'NOT' },
  // The owner of the shared lists, under the handle they go by there.
  { id: 'spaceheadtr', name: 'spaceheadtr' },
];
const NAME_OF: Record<string, string> = Object.fromEntries(RECOMMENDERS.map((r) => [r.id, r.name]));

/**
 * Places we stand behind, by id: a NOT pick, shown on the dark card. Written
 * by hand like PICK_ORGANISERS, never inferred. It starts with the gallery
 * our own show is with.
 */
const PICK_SPOTS: string[] = ['galleria-objets-london'];

/** A place as the files hold it: what a row of the places table would be. */
export interface SpotRow {
  id: string;
  name: string;
  type: SpotType;
  /** A key of PLACES. */
  cityId: string;
  /** '' when the district is not known. */
  area: string;
  /** null when the place came without a pin. */
  lat: number | null;
  lng: number | null;
  /** Who recommends it, first one is the one quoted. */
  by: string[];
  /** '' when they said nothing about it. */
  quote: string;
  /** Its own Google Maps link, when it came with one. */
  url?: string;
  /** What it is good for, in two or three words each. */
  goodFor: string[];
  /** Checked by us in person. */
  checked: boolean;
}

const spots: Spot[] = OUR_SPOTS.map((row) => ({
  ...row,
  city: PLACES[row.cityId]?.name ?? row.cityId,
  country: PLACES[row.cityId]?.country ?? '',
  by: row.by.filter((id) => NAME_OF[id]).map((id) => ({ id, name: NAME_OF[id] })),
  pick: PICK_SPOTS.includes(row.id),
}));

/** The day of the newest snapshot among the files (the places sheet). */
export const RADAR_SEED: RadarData = { updatedAt: '2026-11-23', items, spots };
