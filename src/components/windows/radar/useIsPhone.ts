import { useSyncExternalStore } from 'react';

/** The width under which a window fills the screen (the same 760px every phone rule in Radar uses). */
const mq = typeof window === 'undefined' ? null : window.matchMedia('(max-width: 760px)');

const subscribe = (fn: () => void) => {
  mq?.addEventListener('change', fn);
  return () => mq?.removeEventListener('change', fn);
};

/**
 * True on a phone. For what CSS cannot do: there a card is a short summary
 * that opens the details (DetailSheet), not the whole story with its own
 * way out.
 */
export const useIsPhone = () => useSyncExternalStore(subscribe, () => mq?.matches ?? false);
