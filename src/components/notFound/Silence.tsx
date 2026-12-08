import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { cx } from '@/lib/cx';
import styles from './Silence.module.css';

const LENGTH = 244; // seconds: four minutes and four, 4:04
/** How long the figures take to reach the middle, in ms. The count and the watching begin when they are there. */
const TRAVEL = 900;
/** A hand resting on a mouse is not a move: the pointer may drift this far, in px. */
const DRIFT = 8;
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

type Phase = 'ready' | 'running' | 'done' | 'failed';

/**
 * The 404: 4:04 of nothing. One button. Pressing it takes everything off
 * the page but the figures of the title, which travel to the middle and
 * start counting down. The page stays where it is: no full screen.
 *
 * Nothing means nothing: move the pointer, press a key, touch the screen,
 * scroll or leave the tab, and it has failed. The page then shows how long
 * it lasted, as its title, and offers another try. Sat through to the end,
 * it says "That was nothing" and leads back to the desktop.
 */
export function Silence() {
  const [phase, setPhase] = useState<Phase>('ready');
  const [left, setLeft] = useState(LENGTH);
  const endsAt = useRef(0);
  const page = useRef<HTMLElement>(null);
  const digits = useRef<HTMLSpanElement>(null);
  const running = phase === 'running';

  const start = () => {
    endsAt.current = Date.now() + TRAVEL + LENGTH * 1000;
    setLeft(LENGTH);
    setPhase('running');
  };

  // The figures leave the title for the middle of the page. Nothing else
  // changes its place (the rest only fades), so the way there is the
  // distance between the two middles, measured once and again on a resize.
  // Written to the element itself: it is one visual property, and state
  // here would re-render the page to move a number.
  useLayoutEffect(() => {
    if (!running) return;
    const el = digits.current;
    const box = page.current;
    if (!el || !box) return;
    const place = (travel: boolean) => {
      if (!travel) el.style.transition = 'none';
      el.style.translate = '';
      const at = el.getBoundingClientRect();
      const middle = box.getBoundingClientRect();
      el.style.translate = `0 ${middle.top + middle.height / 2 - (at.top + at.height / 2)}px`;
      if (!travel) {
        // Read once so the jump is applied before the transition comes back.
        void el.offsetHeight;
        el.style.transition = '';
      }
    };
    place(true);
    const onResize = () => place(false);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      el.style.translate = '';
    };
  }, [running]);

  // The count, and the watching for a move. Both begin when the figures arrive.
  useEffect(() => {
    if (!running) return;
    const armedAt = endsAt.current - LENGTH * 1000;
    const tick = window.setInterval(() => {
      const s = Math.min(LENGTH, Math.max(0, Math.ceil((endsAt.current - Date.now()) / 1000)));
      setLeft(s);
      if (s === 0) setPhase('done');
    }, 250);

    const fail = () => {
      if (Date.now() >= armedAt) setPhase('failed');
    };
    let from: { x: number; y: number } | null = null;
    const onMove = (e: PointerEvent) => {
      if (Date.now() < armedAt) return;
      from ??= { x: e.clientX, y: e.clientY };
      if (Math.hypot(e.clientX - from.x, e.clientY - from.y) > DRIFT) setPhase('failed');
    };
    const onHide = () => {
      if (document.hidden) fail();
    };
    const acts = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const;
    window.addEventListener('pointermove', onMove);
    acts.forEach((a) => window.addEventListener(a, fail, { passive: true }));
    document.addEventListener('visibilitychange', onHide);
    return () => {
      window.clearInterval(tick);
      window.removeEventListener('pointermove', onMove);
      acts.forEach((a) => window.removeEventListener(a, fail));
      document.removeEventListener('visibilitychange', onHide);
    };
  }, [running]);

  const lasted = LENGTH - left;
  return (
    <main ref={page} className={cx(styles.page, running && styles.running)}>
      <header className={styles.top} inert={running}>
        <span className={styles.code}>Error 404</span>
        <a className={styles.home} href="/">
          Back to the desktop
        </a>
      </header>

      <div className={styles.centre}>
        {(phase === 'ready' || running) && (
          <>
            <h1 className={styles.title}>
              <span ref={digits} className={styles.digits}>
                {fmt(running ? left : LENGTH)}
              </span>{' '}
              <span className={styles.rest}>of nothing</span>
            </h1>
            <div className={cx(styles.intro, styles.rest)} inert={running}>
              <p className={styles.body}>There’s nothing. Use it as an opportunity for a deep breath.</p>
              <button type="button" className={styles.go} onClick={start}>
                Start
              </button>
            </div>
          </>
        )}
        {phase === 'done' && (
          <>
            <h1 className={styles.title}>That was nothing</h1>
            <a className={styles.go} href="/">
              Back to something
            </a>
          </>
        )}
        {phase === 'failed' && (
          <>
            <h1 className={cx(styles.title, styles.digits)}>{fmt(lasted)}</h1>
            <p className={styles.body}>Nothing is harder than it looks</p>
            <button type="button" className={styles.go} onClick={start}>
              Try again
            </button>
          </>
        )}
      </div>
    </main>
  );
}
