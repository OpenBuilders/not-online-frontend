import type { Door } from '@/data/radarDoor';
import { CALL_TYPES, EVENT_TYPES, type RadarGroup, type RadarType } from '@/data/radar';
import { SPOT_TYPES, type SpotType } from '@/data/spots';

/**
 * Radar's data contract, and the one door its data comes through.
 *
 * Everything Radar shows is a `RadarData`: the listings (events and open
 * calls) and the spots, each record complete in itself. The interface reads
 * it through `getRadar()` and never from a data file. The records come from
 * the database's API.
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
  type: SpotType;
  city: string;
  country: string;
  author: string;
}

export interface RadarFavourites {
  ids: string[];
}

export interface RadarCount {
  items: number;
  spots: number;
  total: number;
}

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';
/** Where the Radar API answers. */
const PATH = { data: '/radar', count: '/radar/count', suggestions: '/radar/spot-suggestions' };

/** All Radar readers share one cached API response. */
export const RADAR_QUERY_KEY = ['radar'] as const;
export const RADAR_FRESH_FOR = 5 * 60_000;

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

/** Every listing and every spot. The only way Radar's records reach the interface. */
export const getRadar = async (): Promise<RadarData> => clean(await fromApi());

/** Counts the records without transferring the full Radar payload. */
export async function getRadarCount(): Promise<RadarCount> {
  const response = await fetch(`${API_URL}${PATH.count}`, { credentials: 'include' });
  if (!response.ok) throw new Error(`The radar count did not load (${response.status}).`);
  const data = (await response.json()) as Partial<RadarCount>;
  const items = typeof data.items === 'number' && Number.isInteger(data.items) && data.items >= 0 ? data.items : 0;
  const spots = typeof data.spots === 'number' && Number.isInteger(data.spots) && data.spots >= 0 ? data.spots : 0;
  return { items, spots, total: items + spots };
}

function favouritesPath(recordId?: string) {
  const base = '/radar/favourites';
  return recordId ? `${base}/${encodeURIComponent(recordId)}` : base;
}

async function favouritesError(response: Response): Promise<Error> {
  const body = (await response.json().catch(() => null)) as { message?: string | string[] } | null;
  const message = Array.isArray(body?.message) ? body.message.join(', ') : body?.message;
  return new Error(message || `The favourite did not save (${response.status}).`);
}

/** Favourites belong to the signed-in user, never to a browser. */
export async function getRadarFavourites(): Promise<RadarFavourites> {
  const response = await fetch(`${API_URL}${favouritesPath()}`, { credentials: 'include' });
  if (!response.ok) throw await favouritesError(response);
  const data = (await response.json()) as Partial<RadarFavourites>;
  return { ids: Array.isArray(data.ids) ? data.ids.filter((id): id is string => typeof id === 'string') : [] };
}

/** Makes the server's saved state match `saved`. */
export async function setRadarFavourite(recordId: string, saved: boolean): Promise<void> {
  const response = await fetch(`${API_URL}${favouritesPath(recordId)}`, {
    method: saved ? 'PUT' : 'DELETE',
    credentials: 'include',
  });
  if (!response.ok) throw await favouritesError(response);
}

/** Sends a tip about a place to the Radar API. */
export async function suggestSpot(suggestion: SpotSuggestion): Promise<void> {
  const response = await fetch(`${API_URL}${PATH.suggestions}`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(suggestion),
  });
  if (!response.ok) throw new Error(`The place was not sent (${response.status}).`);
}
