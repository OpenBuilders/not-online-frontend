import type { RadarItem } from '@/data/radarEvents';

/**
 * Listings we add by hand, on top of the generated catalogue: our own
 * shows and the ones made with us. Same shape as the rest, so every list
 * treats them the same; what makes one special is FEATURES in radarSeed.ts.
 */
export const OUR_ITEMS: RadarItem[] = [
  {
    id: 'gift-of-nothing-2026-london',
    group: 'event',
    type: 'exhibition',
    title: 'Gift of Nothing',
    inst: 'House Objets',
    venue: 'House Objets',
    city: 'London',
    cityId: 'london',
    country: 'UK',
    // 92 Brick Lane, approximate like every pin here.
    lat: 51.5213,
    lng: -0.0716,
    precision: 'venue',
    start: '2026-12-10',
    end: '2026-12-17',
    deadline: null,
    status: 'confirmed',
    note: 'Group exhibition by Galleria Objets and CULTOFNOT',
    tier: null,
    door: null,
    // Our own post about the show: where the banner (PickFeature) and its Open lead.
    url: 'https://www.instagram.com/p/DgAZ0wIMmHE/',
  },
];
