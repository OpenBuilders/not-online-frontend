import { useMemo, useState } from 'react';
import { MaterialIcon } from '@/components/shared/MaterialIcon';
import { SiteSelect } from '@/components/shared/SiteSelect';
import { INDEX, type IndexCategory, type IndexEntry } from '@/data/artIndex';
import { isLive, type RadarItem } from '@/data/radar';
import { useCatalogue } from '../catalogue';
import { cx } from '@/lib/cx';
import styles from './IndexTab.module.css';
import { Flag } from '../Flag';
import { ACCESS, CATEGORY_LABEL } from '../indexMeta';
import { whenLine } from '../radarQuery';

const TIER_WEIGHT = { A: 3, B: 2, C: 1 } as const;
type Access = 'both' | 'everyone' | 'apply';

/** The legend is the filter: what each colour means, and a tap to see only those. */
const LEGEND: { id: Exclude<Access, 'both'>; door: number; about: string }[] = [
  { id: 'everyone', door: 4, about: 'Anyone can enter. Sometimes there is a fee.' },
  { id: 'apply', door: 3, about: 'You apply, they choose. Usually with conditions.' },
];

/** Only the kinds of place that actually occur in it. */
const KINDS = (Object.keys(CATEGORY_LABEL) as IndexCategory[]).filter((c) => INDEX.some((e) => e.cat === c));

/** Cities ranked by the weight of what is in them (A = 3, B = 2, C = 1). */
const CITIES = (() => {
  const w = new Map<string, number>();
  INDEX.forEach((e) => w.set(e.city, (w.get(e.city) ?? 0) + TIER_WEIGHT[e.tier]));
  return [...w.entries()].sort((a, b) => b[1] - a[1]).map(([city]) => city);
})();

const COUNTRY_OF = new Map(INDEX.map((e) => [e.city, e.country]));

/**
 * Organisations, Radar's second section: who takes applications. A call is one round
 * with a deadline; an organisation is the address behind it, taking
 * applications round after round — the places an artist without a gallery
 * can go to. Invitation-only and through-someone are left out; they are the
 * market, not a way into it.
 *
 * The two halves link up: an organisation with a call open right now says
 * so on its row, and opening the row shows the call. Which way in a place
 * is shows as one dot before its name; the two tiles on top explain the
 * colours and filter by them.
 */
export function IndexTab() {
  const [access, setAccess] = useState<Access>('both');
  const [cat, setCat] = useState<IndexCategory | ''>('');
  const [city, setCity] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const { items } = useCatalogue();

  /** Each organisation's calls that are open right now, from the calls half. */
  const openCalls = useMemo(() => {
    const by = new Map<string, RadarItem[]>();
    items.filter((i) => i.group === 'call' && i.inst && isLive(i)).forEach((i) => by.set(i.inst, [...(by.get(i.inst) ?? []), i]));
    return (e: IndexEntry) => by.get(e.name) ?? [];
  }, [items]);

  /** Everything but the access, so its options can say what each would give you. */
  const base = useMemo(() => INDEX.filter((e) => (!cat || e.cat === cat) && (!city || e.city === city)), [cat, city]);
  const rows = useMemo(
    () =>
      base
        .filter((e) => access === 'both' || (access === 'everyone' ? e.door === 4 : e.door === 3))
        // Open to anyone first, then by application; inside each, whoever has a call open now, then the heavier names.
        .sort(
          (a, b) =>
            b.door - a.door ||
            openCalls(b).length - openCalls(a).length ||
            TIER_WEIGHT[b.tier] - TIER_WEIGHT[a.tier] ||
            a.name.localeCompare(b.name),
        ),
    [base, access, openCalls],
  );
  const n = (door: number) => base.filter((e) => e.door === door).length;

  // Any change of filter closes the row that was open.
  const reset = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setOpen(null);
  };

  return (
    <div className={styles.page}>
      <div className={styles.legend} role="group" aria-label="How you get in">
        {LEGEND.map((l) => (
          <button
            key={l.id}
            type="button"
            className={cx(styles.tile, access === l.id && styles.tileOn)}
            onClick={() => reset(setAccess)(access === l.id ? 'both' : l.id)}
            aria-pressed={access === l.id}
          >
            <span className={styles.tileHead}>
              <span className={cx(styles.dot, styles[l.id])} />
              {ACCESS[l.id].label}
              <span className={styles.tileCount}>{n(l.door)}</span>
            </span>
            <span className={styles.tileAbout}>{l.about}</span>
          </button>
        ))}
      </div>

      <div className={styles.filters}>
        <SiteSelect
          size="lg"
          caption="Kind"
          value={cat}
          onChange={(v) => reset(setCat)(v as IndexCategory | '')}
          ariaLabel="Kind of place"
          active={cat !== ''}
          options={[{ value: '', label: 'Every kind' }, ...KINDS.map((value) => ({ value, label: CATEGORY_LABEL[value] }))]}
        />
        <SiteSelect
          size="lg"
          caption="Location"
          value={city}
          onChange={(v) => reset(setCity)(v)}
          ariaLabel="Location"
          active={city !== ''}
          options={[{ value: '', label: 'Everywhere' }, ...CITIES.map((c) => ({ value: c, label: c, icon: <Flag country={COUNTRY_OF.get(c) ?? ''} /> }))]}
        />
      </div>

      {rows.length === 0 ? (
        <div className={styles.empty}>
          <p className={styles.emptyTitle}>Nothing matches</p>
          <p className={styles.emptyBody}>Try both ways in, every kind of place, or everywhere.</p>
        </div>
      ) : (
        <ul className={styles.list}>
          {rows.map((e) => {
            const isOpen = open === e.name;
            const way = e.door === 4 ? ACCESS.everyone : ACCESS.apply;
            const calls = openCalls(e);
            return (
              <li key={e.name} className={cx(styles.row, isOpen && styles.rowOpen)}>
                <button type="button" className={styles.rowHead} onClick={() => setOpen(isOpen ? null : e.name)} aria-expanded={isOpen}>
                  <span className={cx(styles.dot, e.door === 4 ? styles.everyone : styles.apply)} title={way.label} />
                  <span className={styles.name}>{e.name}</span>
                  <span className={styles.meta}>
                    <Flag country={e.country} /> {e.city} · {CATEGORY_LABEL[e.cat]}
                  </span>
                  {calls.length > 0 && <span className={styles.openNow}>{calls.length === 1 ? 'Call open' : `${calls.length} calls open`}</span>}
                  <MaterialIcon name="expand_more" size={18} className={styles.chev} />
                </button>
                {isOpen && (
                  <div className={styles.detail}>
                    {e.note && <p className={styles.note}>{e.note}</p>}
                    {calls.map((c) => (
                      <div key={c.id} className={styles.call}>
                        <span className={styles.callText}>
                          <b>{c.title}</b>
                          {whenLine(c)}
                        </span>
                        <a className={styles.callApply} href={c.url} target="_blank" rel="noreferrer">
                          Apply
                          <MaterialIcon name="arrow_outward" size={13} />
                        </a>
                      </div>
                    ))}
                    <div className={styles.how}>
                      <span className={styles.howLabel}>How to get in · {way.label}</span>
                      <p>{e.route || way.hint}</p>
                    </div>
                    {e.url && (
                      <a className={styles.visit} href={`https://${e.url}`} target="_blank" rel="noreferrer">
                        {e.url}
                        <MaterialIcon name="arrow_outward" size={13} />
                      </a>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <p className={styles.footnote}>Our own read of each place, not an official ranking. Calls change every cycle: check the site before you apply.</p>
    </div>
  );
}
