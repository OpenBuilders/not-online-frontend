import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { cx } from '@/lib/cx';
import styles from './LocationStrip.module.css';

export interface StripLabel {
  id: string;
  text: string;
  /** Where the name sits, in degrees of longitude. */
  lng: number;
  /** A region names a stretch rather than a point. */
  span?: [number, number];
  count: number;
}

interface LocationStripProps {
  /** One per place, west to east; `on: false` draws it greyed while something else is picked. */
  marks: { lng: number; on: boolean }[];
  /** West and east edges of the strip, in degrees. */
  range: [number, number];
  labels: StripLabel[];
  selected: string | null;
  onSelect: (id: string) => void;
  tone: 'lime' | 'pink';
  ariaLabel: string;
}

const PITCH = 8; // px between dot centres
const ROWS = 4;

/**
 * The map, folded flat: every place on one west-to-east line, as a row of
 * dot columns. A column is as tall and as bright as what is in it, in the
 * same dot language as the big maps, so a busy city reads as a bright
 * tower and an empty stretch as a faint floor of dots.
 *
 * It only ever answers "where, roughly, along the line" — which is all a
 * list needs to be narrowed by. Names sit underneath; the ones that would
 * collide give way to the busier neighbour, and a click on any column
 * picks the nearest name, so a hidden label is still one click away.
 */
export function LocationStrip({ marks, range, labels, selected, onSelect, tone, ariaLabel }: LocationStripProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    setWidth(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  const [w, e] = range;
  const cols = Math.max(16, Math.floor(width / PITCH));
  const toPct = (lng: number) => ((lng - w) / (e - w)) * 100;

  const columns = useMemo(() => {
    const all = new Array<number>(cols).fill(0);
    const lit = new Array<number>(cols).fill(0);
    marks.forEach((m) => {
      const c = Math.min(cols - 1, Math.max(0, Math.floor(((m.lng - w) / (e - w)) * cols)));
      all[c] += 1;
      if (m.on) lit[c] += 1;
    });
    const max = Math.max(1, ...all);
    // sqrt, so one busy city does not flatten everything else to a single dot.
    return all.map((n, i) => ({ n, on: lit[i] > 0, level: n === 0 ? 0 : Math.max(1, Math.round(Math.sqrt(n / max) * ROWS)) }));
  }, [marks, cols, w, e]);

  const anyOff = marks.some((m) => !m.on);

  /**
   * Point labels that fit, on two staggered rows: busiest first (the picked
   * one before all), each needs its own width of clear space on its row.
   * Near the ends a label slides inward rather than hanging off the edge.
   */
  const shown = useMemo(() => {
    const out = new Map<string, { x: number; row: number }>();
    if (!width) return out;
    const rows: { x: number; half: number }[][] = [[], []];
    [...labels]
      .filter((l) => !l.span)
      .sort((a, b) => Number(b.id === selected) - Number(a.id === selected) || b.count - a.count)
      .forEach((l) => {
        const half = (l.text.length * 6.1 + 16) / 2;
        const x = Math.min(width - half, Math.max(half, ((l.lng - w) / (e - w)) * width));
        const row = rows.findIndex((placed) => placed.every((p) => Math.abs(p.x - x) >= p.half + half + 4));
        if (row === -1) return;
        rows[row].push({ x, half });
        out.set(l.id, { x, row });
      });
    return out;
  }, [labels, width, selected, w, e]);
  const twoRows = [...shown.values()].some((p) => p.row === 1);

  /** A column click: the stretch it falls in, else the nearest named place. */
  function pickAt(col: number) {
    const lng = w + ((col + 0.5) / cols) * (e - w);
    const inSpan = labels.find((l) => l.span && lng >= l.span[0] && lng <= l.span[1]);
    if (inSpan) return onSelect(inSpan.id);
    const nearest = [...labels].sort((a, b) => Math.abs(a.lng - lng) - Math.abs(b.lng - lng))[0];
    if (nearest) onSelect(nearest.id);
  }

  const height = ROWS * PITCH;

  return (
    <div className={cx(styles.strip, styles[tone])} role="group" aria-label={ariaLabel}>
      <div className={styles.dots} ref={boxRef}>
        {width > 0 && (
          <svg width={width} height={height} viewBox={`0 0 ${cols * PITCH} ${height}`} preserveAspectRatio="none" aria-hidden="true">
            {columns.map((col, c) => (
              <g
                key={c}
                className={cx(styles.col, col.n > 0 && styles.colHit, anyOff && !col.on && col.n > 0 && styles.colOff)}
                onClick={() => col.n > 0 && pickAt(c)}
              >
                <rect x={c * PITCH} y={0} width={PITCH} height={height} className={styles.hit} />
                {Array.from({ length: ROWS }, (_, r) => {
                  const fromBottom = ROWS - r;
                  const lit = fromBottom <= col.level;
                  return (
                    <circle
                      key={r}
                      cx={c * PITCH + PITCH / 2}
                      cy={r * PITCH + PITCH / 2}
                      r={lit ? 2.5 : 1.3}
                      className={lit ? styles.lit : styles.floor}
                      style={lit ? { opacity: 0.35 + 0.65 * (col.level / ROWS) } : undefined}
                    />
                  );
                })}
              </g>
            ))}
          </svg>
        )}
      </div>

      <div className={cx(styles.labels, twoRows && styles.twoRows)}>
        {labels.map((l) => {
          const on = selected === l.id;
          if (l.span) {
            const left = Math.max(0, toPct(l.span[0]));
            const right = Math.min(100, toPct(l.span[1]));
            // The count goes first when the band is too narrow for both (a phone's Europe).
            const fits = ((right - left) / 100) * width >= (l.text.length + String(l.count).length + 1) * 6.6 + 20;
            return (
              <button
                key={l.id}
                type="button"
                className={cx(styles.band, on && styles.on)}
                style={{ left: `${left}%`, width: `calc(${right - left}% - 3px)` }}
                onClick={() => onSelect(l.id)}
                aria-pressed={on}
              >
                {l.text} {fits && <span>{l.count}</span>}
              </button>
            );
          }
          const at = shown.get(l.id);
          if (!at) return null;
          return (
            <button
              key={l.id}
              type="button"
              className={cx(styles.point, on && styles.on)}
              style={{ left: at.x, top: at.row * 26 }}
              onClick={() => onSelect(l.id)}
              aria-pressed={on}
            >
              {l.text}
            </button>
          );
        })}
      </div>
    </div>
  );
}
