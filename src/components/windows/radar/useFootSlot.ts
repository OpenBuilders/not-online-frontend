import { useSyncExternalStore } from 'react';

const never = () => () => {};
const find = () => document.querySelector('[data-window-foot]');

/**
 * The desktop's close bar at the foot of a phone's screen (HomeBar), where
 * a window may put one round button of its own beside the cross; null on a
 * desktop that has no such bar. Read as an external store rather than in
 * an effect: the bar is committed in the same pass as a window that opens,
 * so it is not there yet during that window's first render, and React
 * reads the snapshot again once the pass is in the page.
 */
export const useFootSlot = () => useSyncExternalStore(never, find, () => null);
