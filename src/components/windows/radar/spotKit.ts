import type { Spot } from '@/api/radar';

/** The place's own Google Maps link, or a search for it by name and city. */
export const mapsUrl = (spot: Spot) =>
  spot.url ??
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([spot.name, spot.area, spot.city].filter(Boolean).join(', '))}`;

/** Who recommends a spot, as names. */
export const spotWho = (spot: Spot) => spot.by.map((b) => b.name).join(', ');
