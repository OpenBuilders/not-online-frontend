/**
 * The picture for a type of listing or place, one per type: the OB icon
 * series hosted on the CDN. "art week" is art-week.webp.
 * Nearly every one is drawn at half size in the middle of its file, so a
 * small thumbnail zooms into it (KindSegments' .zoom).
 */
export const typeIcon = (type: string) => `https://not.ams3.cdn.digitaloceanspaces.com/tools/radar/icons/${type.replace(/\s+/g, '-')}.webp`;

/** The pictures made to fill the square edge to edge: these are shown as they are. */
const FULL_SIZE = new Set(['fair', 'biennial']);
export const isFullSizeIcon = (type: string) => FULL_SIZE.has(type);
