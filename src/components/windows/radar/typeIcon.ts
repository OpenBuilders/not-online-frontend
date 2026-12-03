/**
 * The picture for a type of listing or place, one per type: the OB icon
 * series, built into public/assets/radar/icons by
 * scripts/radar-data/icons/build_icons.py. "art week" is art-week.webp.
 * Nearly every one is drawn at half size in the middle of its file, so a
 * small thumbnail zooms into it (KindSegments' .zoom).
 */
export const typeIcon = (type: string) => `/assets/radar/icons/${type.replace(/\s+/g, '-')}.webp`;

/** The pictures made to fill the square edge to edge (`full` in build_icons.py): these are shown as they are. */
const FULL_SIZE = new Set(['fair', 'biennial']);
export const isFullSizeIcon = (type: string) => FULL_SIZE.has(type);
