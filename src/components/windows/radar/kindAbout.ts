import type { RadarType } from '@/data/radar';
import type { SpotType } from '@/data/spots';

/**
 * What a kind stands for, in a line: said on its segment in By kind
 * (KindSegments), under the kind's name. It replaced a run of the first
 * few names inside, which said what was in the segment today and not what
 * the segment is. A Record over the type, so a new kind without a line
 * fails the build.
 */
export const TYPE_ABOUT: Record<RadarType, string> = {
  exhibition: 'Solo and group shows in museums and galleries',
  fair: 'Galleries selling under one roof for a few days',
  biennial: 'Big recurring shows that take over a city',
  'art week': 'A city’s galleries and fairs, all open the same week',
  auction: 'Sales at the auction houses, with public previews',
  'open call': 'Send your work in: shows, commissions, publications',
  residency: 'Time, a studio and a place to live, somewhere else',
  grant: 'Money for a project or for your practice',
  prize: 'Awards with a jury, money and often a show',
  education: 'Courses, schools and study programmes',
};

export const SPOT_ABOUT: Record<SpotType, string> = {
  coffee: 'Good coffee, somewhere you can sit',
  bakery: 'Bread and pastry worth the detour',
  food: 'Where to eat, from cheap to proper',
  bar: 'Where the evening goes after an opening',
  music: 'Small rooms with live music',
  books: 'Bookshops, art and otherwise',
  library: 'Quiet rooms and shelves to look things up',
  records: 'Record shops to dig in',
  gallery: 'Galleries worth dropping into on any day',
  museum: 'Museums and their collections',
  culture: 'Spaces with a programme: talks, performance, screenings',
  cinema: 'Independent and repertory screens',
  filmlab: 'Film developed, scanned and printed',
  work: 'Desks and studios to work from',
  shop: 'Shops worth going into',
  market: 'Markets, flea and food',
  outdoors: 'Parks, water and somewhere to walk',
  gym: 'Places to train',
  bikes: 'Bike shops, repairs and rental',
  fun: 'Things to do that are not art',
  odd: 'Places that fit nowhere else',
};
