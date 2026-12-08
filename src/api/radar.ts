import type { Door } from '@/data/radarDoor';
import { CALL_TYPES, EVENT_TYPES, type RadarGroup, type RadarType } from '@/data/radar';
import { SPOT_TYPES, type SpotType } from '@/data/spots';

/**
 * Radar's data contract, and the one door its data comes through.
 *
 * Everything Radar shows is a `RadarData`: the listings (events and open
 * calls) and the spots, each record complete in itself. The interface reads
 * it through `getRadar()` and never from a data file, so where the records
 * live is this module's business alone:
 *
 * - today they are built from the files in src/data (radarSeed.ts);
 * - with `VITE_RADAR_SOURCE=api` they are fetched from the database's API.
 *
 * What the API has to return is exactly the shape below. A record is a
 * read model, joined on the server: a listing carries its city and country
 * as words and whether we stand behind its organiser; a spot carries the
 * names of who recommends it. The tables behind it are free to be
 * normalised (organisers, cities, people); the client does no joins.
 *
 * Rules the records keep:
 * - `id` is an opaque string, stable for the life of the record and unique
 *   across listings AND spots: favourites keep bare ids of both in one list.
 * - Dates are calendar dates, 'YYYY-MM-DD', no time and no zone.
 * - A kind (`type`) the app does not know is not shown as broken: an
 *   unknown kind of place becomes an 'odd' spot, an unknown kind of listing
 *   is left out (see `clean`). New kinds ship with the app, because each
 *   has its icon and its words here.
 */

/** A pick given the whole row instead of a card: its own picture and a few more words. */
export interface PickFeature {
  /** A poster, portrait. */
  image: string;
  /** What it is, in the poster's own words. */
  kicker: string;
  address: string;
  /** About the place, in a sentence or two. */
  about: string;
  mapsUrl: string;
}

/** An event or an open call. */
export interface RadarItem {
  id: string;
  group: RadarGroup;
  type: RadarType;
  title: string;
  /** The organiser, as named in the Index ('' when it is not in it). */
  inst: string;
  venue: string;
  city: string;
  /** Slug; places inside a mapped city share its id (Riehen is Basel). */
  cityId: string;
  country: string;
  lat: number | null;
  lng: number | null;
  /** How well the pin is placed: the building, the district, only the city, or online. */
  precision: 'venue' | 'area' | 'city' | 'none';
  /** Events only. */
  start: string | null;
  end: string | null;
  /** Calls only; null is a rolling call with no deadline. */
  deadline: string | null;
  /** 'estimated': the dates follow the usual calendar and are not announced yet. */
  status: 'confirmed' | 'estimated';
  note: string;
  /** The organiser's weight and how you get in, from the Index. */
  tier: 'A' | 'B' | 'C' | null;
  door: Door | null;
  url: string;
  /** Calls only: who can apply, what you get, what it costs. */
  who?: string;
  get?: string;
  fee?: string;
  /** A NOT pick: we stand behind its organiser. Set by hand, never inferred. */
  pick: boolean;
  /** Present on a pick that gets the full row. */
  feature: PickFeature | null;
  /** The address of its lettering picture (a CDN URL from the database). Without one the card shows the kind's icon (Lettering.tsx). */
  lettering?: string;
}

/** A place someone we trust goes to. */
export interface Spot {
  id: string;
  name: string;
  type: SpotType;
  cityId: string;
  city: string;
  country: string;
  /** '' when the district is not known. */
  area: string;
  /** null when the place came without a pin. */
  lat: number | null;
  lng: number | null;
  /** Who recommends it; the first one is the one quoted. */
  by: { id: string; name: string }[];
  /** '' when they said nothing about it. */
  quote: string;
  /** Its own Google Maps link, when it came with one. */
  url?: string;
  /** What it is good for, in two or three words each. */
  goodFor: string[];
  /** Checked by us in person. */
  checked: boolean;
  /** A NOT pick: a place we stand behind. Set by hand. */
  pick: boolean;
  /** The address of its lettering picture, as for a listing. Without one the card shows the kind's icon. */
  lettering?: string;
}

export interface RadarData {
  /** When the records last changed, ISO. What a later, cheaper sync would ask "anything since?" with. */
  updatedAt: string;
  items: RadarItem[];
  spots: Spot[];
}

/** A place a member tells us about (ShareSpotForm). */
export interface SpotSuggestion {
  link: string;
  words: string;
}

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';
const FROM_API = import.meta.env.VITE_RADAR_SOURCE === 'api';
/** Where the database answers. Proposed paths: nothing serves them yet. */
const PATH = { data: '/radar', suggestions: '/radar/spot-suggestions' };

const LISTING_TYPES: Record<RadarGroup, readonly string[]> = { event: EVENT_TYPES, call: CALL_TYPES };

/**
 * What came in, made safe to draw. The app's own files are checked by the
 * compiler; a database is not, and one record with a kind added there
 * before the app knows it must not take the window down.
 */
function clean(raw: unknown): RadarData {
  const data = raw as Partial<RadarData> | null;
  if (!data || !Array.isArray(data.items) || !Array.isArray(data.spots)) {
    throw new Error('The radar data came back in a shape this app does not know.');
  }
  return {
    updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : '',
    items: data.items.filter((i) => Boolean(i?.id && i.title) && (LISTING_TYPES[i.group] ?? []).includes(i.type)),
    spots: data.spots.filter((s) => Boolean(s?.id && s.name)).map((s) => (s.type in SPOT_TYPES ? s : { ...s, type: 'odd' as const })),
  };
}

async function fromApi(): Promise<unknown> {
  const response = await fetch(`${API_URL}${PATH.data}`, { credentials: 'include' });
  if (!response.ok) throw new Error(`The radar did not load (${response.status}).`);
  return response.json();
}

/** The files in src/data, as their own chunk: it is fetched like data, not shipped with the window. */
const fromSeed = async (): Promise<unknown> => (await import('@/data/radarSeed')).RADAR_SEED;

/** Every listing and every spot. The only way Radar's records reach the interface. */
export const getRadar = async (): Promise<RadarData> => clean(await (FROM_API ? fromApi() : fromSeed()));

const SUGGESTIONS_KEY = 'nothing.radar.spotSuggestions.v1';

/** Sends a tip about a place. Without the API it queues in this browser, as the prototype always did. */
export async function suggestSpot(suggestion: SpotSuggestion): Promise<void> {
  if (FROM_API) {
    const response = await fetch(`${API_URL}${PATH.suggestions}`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(suggestion),
    });
    if (!response.ok) throw new Error(`The place was not sent (${response.status}).`);
    return;
  }
  try {
    const queue = JSON.parse(localStorage.getItem(SUGGESTIONS_KEY) ?? '[]') as unknown[];
    localStorage.setItem(SUGGESTIONS_KEY, JSON.stringify([{ ...suggestion, at: new Date().toISOString() }, ...queue]));
  } catch {
    // Storage blocked: the thank-you still shows; nothing else depends on it.
  }
}
