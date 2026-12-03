import { useSyncExternalStore } from 'react';
import { readLayout, writeLayout } from './layoutStore';

/**
 * What a card's preview square shows, while the two are being compared:
 * the kind's icon, or lettering made from the name (lettering/), where the
 * name picks its own composition. One switch for Events, calls and Spots.
 * One of the two comes out, and this switch with it.
 */
export const PREVIEW_MODES = ['icons', 'lettering'] as const;
export type PreviewMode = (typeof PREVIEW_MODES)[number];

const KEY = 'nothing.radar.preview.v2';
let mode: PreviewMode = readLayout(KEY, PREVIEW_MODES, 'icons');
const listeners = new Set<() => void>();

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};

export function setPreviewMode(next: PreviewMode) {
  mode = next;
  writeLayout(KEY, next);
  listeners.forEach((fn) => fn());
}

/** The mode in force; every card on screen follows it. */
export const usePreviewMode = () => useSyncExternalStore(subscribe, () => mode);
