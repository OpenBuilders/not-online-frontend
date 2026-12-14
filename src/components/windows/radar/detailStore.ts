import { useSyncExternalStore } from 'react';

/** What the details are open on: a listing (event or call) or a spot. */
export interface DetailRef {
  kind: 'item' | 'spot';
  id: string;
}

let current: DetailRef | null = null;
/** What had the focus when the details opened; it gets it back. */
let opener: HTMLElement | null = null;
const listeners = new Set<() => void>();

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};
const emit = () => listeners.forEach((fn) => fn());

/**
 * One details sheet for the whole window (DetailSheet), opened from any
 * card or row. A store rather than props, so a card deep in a shelf does
 * not need a callback handed down through every list above it.
 */
export function openDetail(ref: DetailRef) {
  opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  current = ref;
  emit();
}

export function closeDetail() {
  if (!current) return;
  current = null;
  emit();
  opener?.focus();
  opener = null;
}

export const useDetail = () => useSyncExternalStore(subscribe, () => current);
