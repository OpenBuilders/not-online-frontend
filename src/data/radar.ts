import type { RadarItem } from '@/api/radar';
import type { GlossarySection } from '@/data/smmGlossary';

/**
 * What the app knows about Radar's listings that is not a record: the
 * kinds there are and their icons, the date maths, what counts as live,
 * and the glossary. The records themselves come through @/api/radar.
 */

export type RadarGroup = 'event' | 'call';
export type EventType = 'exhibition' | 'fair' | 'biennial' | 'art week' | 'auction';
export type CallType = 'open call' | 'residency' | 'grant' | 'prize' | 'education';
export type RadarType = EventType | CallType;
export type { PickFeature, RadarItem } from '@/api/radar';

export const EVENT_TYPES: EventType[] = ['exhibition', 'fair', 'biennial', 'art week', 'auction'];
export const CALL_TYPES: CallType[] = ['open call', 'residency', 'grant', 'prize', 'education'];
/** The line icon each type wears in a list of types (the type filter): a Material Symbols name. */
export const TYPE_ICON: Record<RadarType, string> = {
  exhibition: 'wall_art',
  fair: 'festival',
  biennial: 'event_repeat',
  'art week': 'date_range',
  auction: 'gavel',
  'open call': 'campaign',
  residency: 'cottage',
  grant: 'payments',
  prize: 'workspace_premium',
  education: 'school',
};

// ---- dates ------------------------------------------------------------------

const pad = (n: number) => String(n).padStart(2, '0');
const d = new Date();
/** Today in the viewer's own calendar: the listings are real, so is the date. */
export const TODAY = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const DAY = 86_400_000;
export const daysUntil = (iso: string) => Math.round((Date.parse(iso) - Date.parse(TODAY)) / DAY);

/** A call that closes within two weeks. */
export const isClosingSoon = (item: RadarItem) =>
  item.group === 'call' && !!item.deadline && daysUntil(item.deadline) >= 0 && daysUntil(item.deadline) <= 14;

/** An event that has opened and not yet closed. */
export const isOnNow = (item: RadarItem) =>
  item.group === 'event' && !!item.start && !!item.end && item.start <= TODAY && item.end >= TODAY;

/** Still worth showing: an event not yet over, a call not yet past its deadline (rolling calls always). */
export function isLive(item: RadarItem): boolean {
  if (item.group === 'call') return !item.deadline || daysUntil(item.deadline) >= 0;
  return !!item.end && daysUntil(item.end) >= 0;
}

/**
 * The date a listing is ordered by: the deadline for a call, the opening
 * for an event — or today, for one already on. Rolling calls sort last.
 */
export function keyDate(item: RadarItem): string {
  if (item.group === 'call') return item.deadline ?? '9999-12-31';
  return item.start && item.start < TODAY ? TODAY : (item.start ?? '9999-12-31');
}

// ---- cities -----------------------------------------------------------------

/** The cities with a drawn local map (cityMaps.ts), in the order the picker lists them. */
export const MAPPED_CITY_IDS = [
  'london', 'new-york', 'paris', 'los-angeles', 'miami', 'hong-kong', 'seoul',
  'berlin', 'amsterdam', 'basel', 'shanghai', 'madrid', 'venice',
] as const;

/** Great-circle distance in km. */
export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371;
  const toRad = (x: number) => (x * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// ---- glossary -----------------------------------------------------------------

export const RADAR_GLOSSARY: GlossarySection[] = [
  {
    id: 'applying',
    tone: 'pink',
    label: 'applying',
    kicker: 'the words on an open call',
    terms: [
      { term: 'open call', body: 'anyone can apply — the opposite of an **invitation-only** programme. read who "anyone" actually means before you start.' },
      { term: 'application fee', body: 'money you pay to be considered. common, but a call that **charges you to apply** is worth a second look at who it is for.' },
      { term: 'statement', body: 'a short text on what you make and why. one honest paragraph **beats a page of theory**.' },
      { term: 'stipend', body: 'a fixed sum for living while you work — **not a fee for the work itself**.' },
      { term: 'honorarium', body: 'a one-off payment for a talk, a workshop or a contribution. usually **smaller than it sounds**.' },
      { term: 'production budget', body: 'money for making the piece, kept separate from what you are paid. **ask which one a number is**.' },
    ],
  },
  {
    id: 'doors',
    tone: 'ink',
    label: 'getting in',
    kicker: 'the two ways in, and the ones we leave out',
    terms: [
      { term: 'for everyone', body: 'an open call, open show or competition. **you can apply today**, sometimes with a fee.' },
      { term: 'through apply', body: 'an application with conditions: age, country, years of practice. **read the small print first**.' },
      { term: 'through someone', body: 'needs a gallery, a curator, a nomination or **your country\'s arts fund** to put you forward. not listed: you cannot act on it alone.' },
      { term: 'invitation only', body: 'they choose. the way in is **a track record they notice**, not a form. not listed either.' },
      { term: 'nomination', body: 'someone already inside **puts your name forward**. you usually cannot nominate yourself.' },
    ],
  },
  {
    id: 'going',
    tone: 'lime',
    label: 'going',
    kicker: 'the words on an invitation',
    terms: [
      { term: 'vernissage', body: 'the opening night. **the party**, more than the show.' },
      { term: 'finissage', body: 'the closing night. quieter, and often **the better time** to actually see the work.' },
      { term: 'biennial', body: 'a large exhibition every **two years**, usually spread across a city.' },
      { term: 'kunsthalle', body: 'a public exhibition hall **with no collection of its own** — it only shows, never keeps.' },
      { term: 'artist-run space', body: 'a venue **run by artists** rather than by an institution or a dealer.' },
    ],
  },
  {
    id: 'money',
    tone: 'ink',
    label: 'the money',
    kicker: 'who pays for any of it',
    terms: [
      { term: 'patron', body: 'a person or family who funds art **privately**, often for decades.' },
      { term: 'corporate sponsor', body: 'a company paying for visibility. **the logo is the point** — read who it is.' },
      { term: 'foundation', body: 'an organisation set up to **give money away** for a stated purpose.' },
      { term: 'NOT pick', body: 'our mark: an organisation **we know and stand behind**. no mark does not mean bad — just not ours to vouch for.' },
    ],
  },
];
