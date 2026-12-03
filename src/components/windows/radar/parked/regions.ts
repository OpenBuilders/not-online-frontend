/**
 * The three parts of the world Radar splits the field into, shared by the
 * map (which draws each one large) and the location strip (which lays them
 * out west to east). A box in degrees; anything outside all three is
 * "elsewhere" and only shows at world level.
 */
export const REGIONS = [
  { id: 'america', name: 'North America', short: 'America', w: -126, e: -58, n: 50, s: 16 },
  { id: 'europe', name: 'Europe', short: 'Europe', w: -12, e: 40, n: 61, s: 35 },
  { id: 'east', name: 'East', short: 'East', w: 30, e: 146, n: 48, s: -4 },
] as const;

export type Region = (typeof REGIONS)[number];
export type RegionId = Region['id'];

export const inRegion = (r: Region, lat: number, lng: number) => lng >= r.w && lng <= r.e && lat <= r.n && lat >= r.s;

/** The region a point falls in, Europe first where the boxes overlap (the Gulf sits in both). */
export const regionOf = (lat: number, lng: number): Region | undefined =>
  REGIONS.find((r) => r.id === 'europe' && inRegion(r, lat, lng)) ?? REGIONS.find((r) => inRegion(r, lat, lng));

/** West to east across every region, with a little air at both ends. */
export const WORLD_RANGE: [number, number] = [-130, 150];
