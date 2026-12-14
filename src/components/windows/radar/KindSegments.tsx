import { useMemo, useState, type ReactNode } from 'react';
import { MaterialIcon } from '@/components/shared/MaterialIcon';
import { cx } from '@/lib/cx';
import { openDetail, type DetailRef } from './detailStore';
import { Flag } from './Flag';
import { Heart } from './Heart';
import type { useFavourites } from './radarQuery';
import styles from './KindSegments.module.css';
import { useIsPhone } from './useIsPhone';

/** One line in a segment: a place, a show, a call. */
export interface SegmentRow {
  id: string;
  title: string;
  /** The country it is in, for the flag before its place ('' for none). */
  country: string;
  /** Its date, as the one field every list uses (DateBadge); spots have none. */
  badge?: ReactNode;
  /** Where and who — one muted line. */
  meta: string;
  /** A sentence under it, when there is one. */
  note?: string;
  href: string;
  /** The way out, in a word or two: Open, Apply, Maps. */
  action: string;
  /** What the details open on, on a phone. */
  detail: DetailRef;
  /** Checked by us in person. */
  checked?: boolean;
  /** One of ours. */
  pick?: boolean;
}

export interface Segment {
  id: string;
  label: string;
  /** The kind's icon (typeIcon). */
  icon: string;
  /** What the kind stands for, in a line (kindAbout.ts). */
  about: string;
  /** The icon's drawing sits small in its file: show the middle of it. */
  zoom?: boolean;
  rows: SegmentRow[];
  /** How many more it holds that this reader cannot open: counted, not listed. */
  locked?: number;
}

interface KindSegmentsProps {
  segments: Segment[];
  favourites: ReturnType<typeof useFavourites>;
  /** What the line standing for a segment's locked rows does: opens the join CTA. */
  onLocked?: () => void;
}

/** Everything a segment holds, the rows a guest cannot open included. */
const sizeOf = (s: Segment) => s.rows.length + (s.locked ?? 0);

/**
 * A list folded by kind: one segment per kind, biggest first, each opening
 * in place to plain rows. The layout every list opens in — Events, Apply
 * and Spots. In a card list, eighty cards repeat the same eight pictures;
 * here the picture is said once, on the segment, and a thing is its name
 * and one line under it: its date, then the country's flag and the place.
 * The rows start at the sheet's edge, under the segment's picture; nothing
 * is left empty beside them.
 *
 * A segment says what its kind stands for, in a line under the name, so
 * the page reads as an overview before anything is opened. Several can be
 * open at once: comparing two kinds should not mean losing
 * your place in one of them.
 *
 * On a phone a row is the name and one line, and the whole row opens the
 * details (DetailSheet); the heart and the way out are there.
 *
 * Where a reader is shown only some of a segment (a guest in Spots), the
 * segment still counts all of it, and its last line says how many more
 * there are and is the way to join.
 */
export function KindSegments({ segments, favourites, onLocked }: KindSegmentsProps) {
  const phone = useIsPhone();
  const groups = useMemo(
    () =>
      segments
        .filter((s) => sizeOf(s) > 0)
        .map((s, i) => ({ s, i }))
        .sort((a, b) => sizeOf(b.s) - sizeOf(a.s) || a.i - b.i)
        .map((x) => x.s),
    [segments],
  );

  // A lone segment has nothing to be an overview of: it starts open.
  const [open, setOpen] = useState<string[]>(() => (groups.length === 1 ? [groups[0].id] : []));

  return (
    <ul className={styles.groups}>
      {groups.map((seg) => {
        const isOpen = open.includes(seg.id);
        return (
          <li key={seg.id} className={cx(styles.group, isOpen && styles.groupOpen)}>
            <button
              type="button"
              className={styles.head}
              onClick={() => setOpen((cur) => (cur.includes(seg.id) ? cur.filter((t) => t !== seg.id) : [...cur, seg.id]))}
              aria-expanded={isOpen}
            >
              <span className={cx(styles.thumb, seg.zoom && styles.zoom)} aria-hidden="true">
                <img src={seg.icon} alt="" loading="lazy" decoding="async" />
              </span>
              <span className={styles.headText}>
                <span className={styles.kind}>
                  {seg.label} <span className={styles.n}>{sizeOf(seg)}</span>
                </span>
                <span className={styles.about}>{seg.about}</span>
              </span>
              <MaterialIcon name="expand_more" size={20} className={styles.chev} />
            </button>

            {isOpen && (
              <ol className={styles.rows}>
                {seg.rows.map((r) => (
                  <li key={r.id} className={styles.row}>
                    <div className={styles.rowText}>
                      <span className={styles.name}>
                        {phone ? (
                          <button type="button" className={styles.open} onClick={() => openDetail(r.detail)}>
                            {r.title}
                          </button>
                        ) : (
                          r.title
                        )}
                        {r.checked && (
                          <span className={styles.checked} title="We have been, and it holds up">
                            <MaterialIcon name="verified" size={13} />
                            <span className={styles.srOnly}>checked by us</span>
                          </span>
                        )}
                        {r.pick && <span className={styles.pick}>NOT pick</span>}
                      </span>
                      <span className={styles.meta}>
                        {r.badge}
                        {/* The country, as the little sticker it is everywhere else, before the place it belongs to. */}
                        {r.country && <Flag country={r.country} className={styles.flag} />}
                        <span className={styles.metaText}>{r.meta}</span>
                      </span>
                      {r.note && <span className={styles.note}>{r.note}</span>}
                    </div>
                    {phone ? (
                      <MaterialIcon name="chevron_right" size={18} className={styles.rowChev} />
                    ) : (
                      <>
                        <Heart saved={favourites.has(r.id)} onToggle={() => favourites.toggle(r.id)} name={r.title} />
                        <a className={styles.go} href={r.href} target="_blank" rel="noreferrer" aria-label={`${r.action}: ${r.title}`}>
                          {r.action}
                          <MaterialIcon name="arrow_outward" size={13} />
                        </a>
                      </>
                    )}
                  </li>
                ))}
                {seg.locked ? (
                  <li className={styles.lockRow}>
                    <button type="button" className={styles.lock} onClick={onLocked}>
                      <MaterialIcon name="lock" size={15} />
                      <span className={styles.lockText}>
                        {seg.locked} more for Nothing Club members
                      </span>
                      <span className={styles.lockJoin}>Join</span>
                    </button>
                  </li>
                ) : null}
              </ol>
            )}
          </li>
        );
      })}
    </ul>
  );
}
