/**
 * The kinds of place a spot can be: what the app knows about spots that is
 * not a record. The spots themselves come through @/api/radar.
 */

export type SpotType =
  | 'coffee'
  | 'bakery'
  | 'food'
  | 'bar'
  | 'music'
  | 'books'
  | 'library'
  | 'records'
  | 'gallery'
  | 'museum'
  | 'culture'
  | 'cinema'
  | 'filmlab'
  | 'work'
  | 'shop'
  | 'market'
  | 'outdoors'
  | 'gym'
  | 'bikes'
  | 'fun'
  | 'odd';

/** In the order the filter lists them. */
export const SPOT_TYPES: Record<SpotType, { label: string; icon: string }> = {
  coffee: { label: 'Coffee', icon: 'local_cafe' },
  bakery: { label: 'Bakery', icon: 'bakery_dining' },
  food: { label: 'Food', icon: 'restaurant' },
  bar: { label: 'Bar', icon: 'local_bar' },
  music: { label: 'Live music', icon: 'music_note' },
  books: { label: 'Books', icon: 'menu_book' },
  library: { label: 'Library', icon: 'local_library' },
  records: { label: 'Records', icon: 'album' },
  gallery: { label: 'Gallery', icon: 'palette' },
  museum: { label: 'Museum', icon: 'museum' },
  culture: { label: 'Culture space', icon: 'theater_comedy' },
  cinema: { label: 'Cinema', icon: 'movie' },
  filmlab: { label: 'Film lab', icon: 'camera_roll' },
  work: { label: 'Coworking', icon: 'laptop_mac' },
  shop: { label: 'Shop', icon: 'shopping_bag' },
  market: { label: 'Market', icon: 'storefront' },
  outdoors: { label: 'Outside', icon: 'park' },
  gym: { label: 'Gym', icon: 'fitness_center' },
  bikes: { label: 'Bikes', icon: 'pedal_bike' },
  fun: { label: 'Things to do', icon: 'attractions' },
  odd: { label: 'Odd spot', icon: 'explore' },
};

export type { Spot } from '@/api/radar';
