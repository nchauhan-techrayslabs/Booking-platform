import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, ArrowUpRight, CalendarBlank, CaretDown, CurrencyCircleDollar, CaretLeft, CaretRight, Check, Globe, Plus, ShieldCheck, Warning, X,
} from '@phosphor-icons/react';
import { Sidebar } from '../../components/layout/Sidebar';
import {
  AHEAD_OPTIONS, BOOKED, DAYS, DEFAULT_UNAVAILABLE, DEFAULT_WEEK, GAP_OPTIONS, NOTICE_OPTIONS, RULE_DEFAULTS, SLOTS,
  fmtRange, fmtRanges, fmtTime, overlaps, sameRanges, sortRanges,
  type DayName, type Range, type Unavailable, type Week,
} from './availabilityData';
import styles from './Availability.module.css';

/* ---------- time select used by the inline editor ---------- */
function TimeSelect({ label, value, onChange, ranges }: { label: string; value: number; onChange: (v: number) => void; ranges: Range[] }) {
  const [open, setOpen] = useState(false);
  const inUse = (t: number) => ranges.some((r) => t >= r.start && t <= r.end);
  return (
    <div className={styles.tsWrap}>
      <button type="button" className={[styles.ts, open ? styles.tsOpen : ''].join(' ')} aria-label={label} aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen(!open)}>
        {fmtTime(value)}<CaretDown size={10} />
      </button>
      {open && (
        <div className={styles.tsList} role="listbox" aria-label={`${label} options`}>
          <div
            className={styles.tsScroll}
            ref={(el) => {
              const kid = el?.children[Math.max(0, SLOTS.indexOf(value) - 2)] as HTMLElement | undefined;
              if (el && kid) el.scrollTop = kid.offsetTop - el.offsetTop;
            }}
          >
            {SLOTS.map((t) => {
              const used = inUse(t);
              return (
                <div
                  key={t}
                  role="option"
                  aria-selected={t === value}
                  aria-disabled={used}
                  className={[styles.tsOpt, t === value ? styles.tsSel : '', used ? styles.tsUsed : ''].join(' ')}
                  onClick={() => { if (!used) { onChange(t); setOpen(false); } }}
                >
                  <span>{fmtTime(t)}</span>
                  {used ? <small>In use</small> : t === value ? <Check size={11} /> : null}
                </div>
              );
            })}
          </div>
          <p className={styles.tsFoot}>Times already in your hours are greyed out.</p>
        </div>
      )}
    </div>
  );
}

/* ---------- copy popover ---------- */
function CopyPopover({ week, source, onCancel, onApply }: { week: Week; source: DayName; onCancel: () => void; onApply: (targets: DayName[]) => void }) {
  const src = week[source].ranges;
  const others = DAYS.filter((d) => d !== source);
  const same = (d: DayName) => week[d].on && sameRanges(week[d].ranges, src);
  const [picked, setPicked] = useState<DayName[]>(() => {
    const differing = others.filter((d) => week[d].on && !same(d));
    const weekdays = differing.filter((d) => !['Saturday', 'Sunday'].includes(d));
    return weekdays.length ? weekdays : differing.slice(0, 1);
  });
  const sameDays = others.filter(same);
  const short = (d: DayName) => d.slice(0, 3);
  const joined = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}` : xs[0]);
  const cta = picked.length === 1 ? `Copy to ${picked[0]}` : picked.length === 0 ? 'Copy' : `Copy to ${picked.length} days`;
  return (
    <div className={styles.pop} role="dialog" aria-label={`Copy ${source}’s hours to`}>
      <p className={styles.popTitle}>{`Copy ${source}’s hours to`}</p>
      <p className={styles.popSub}>{fmtRanges(src)}</p>
      {sameDays.length > 0 && <p className={styles.popNote}>{`${joined(sameDays.map(short))} already have these hours — nothing to copy there.`}</p>}
      <div className={styles.popList}>
        {others.map((d) => {
          const isSame = same(d);
          const checked = isSame || picked.includes(d);
          return (
            <label key={d} className={[styles.popRow, isSame ? styles.popSame : ''].join(' ')}>
              <input
                type="checkbox"
                checked={checked}
                disabled={isSame}
                aria-label={d}
                onChange={() => setPicked((p) => (p.includes(d) ? p.filter((x) => x !== d) : [...p, d]))}
              />
              <span>{d}</span>
              {isSame ? <small>Same hours</small> : !week[d].on ? <small>Turns it on</small> : null}
            </label>
          );
        })}
      </div>
      <p className={styles.popFoot}>Replaces the hours on the days you pick.</p>
      <div className={styles.popActions}>
        <button type="button" className={styles.popCancel} onClick={onCancel}>Cancel</button>
        <button type="button" className={styles.popGo} disabled={picked.length === 0} onClick={() => onApply(picked)}>{cta}</button>
      </div>
    </div>
  );
}

/* ---------- add unavailable days modal ---------- */
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MON3 = MONTHS.map((m) => m.slice(0, 3));
const DOW3 = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const iso = (y: number, m: number, d: number) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const FIRST_PICKABLE = '2026-10-12';
const nice = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return `${DOW3[(new Date(y, m - 1, d).getDay() + 6) % 7]}, ${MON3[m - 1]} ${d}`;
};

function UnavailableModal({ existing, onClose, onAdd }: { existing: Unavailable[]; onClose: () => void; onAdd: (u: Unavailable) => void }) {
  const [year, setYear] = useState(2026);
  const [month, setMonth] = useState(9);
  const [from, setFrom] = useState<string | null>(null);
  const [to, setTo] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const blocked = (s: string) => s < FIRST_PICKABLE || existing.some((u) => s >= u.from && s <= u.to);
  const first = (new Date(year, month, 1).getDay() + 6) % 7;
  const count = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [...Array(first).fill(null), ...Array.from({ length: count }, (_, i) => i + 1)];

  function pick(s: string) {
    if (!from || (from && to)) { setFrom(s); setTo(null); return; }
    if (s < from) { setTo(from); setFrom(s); } else if (s === from) { setTo(null); } else setTo(s);
  }
  const lo = from;
  const hi = to ?? from;
  const days = lo && hi ? Math.round((new Date(hi).getTime() - new Date(lo).getTime()) / 86400000) + 1 : 0;
  const clash = lo && hi ? BOOKED.filter((b) => b.date >= lo && b.date <= hi) : [];
  const firstBlock = existing[0];
  return (
    <div className={styles.overlay} role="presentation" onClick={onClose}>
      <div className={styles.modal} role="dialog" aria-modal="true" aria-label="Add unavailable days" onClick={(e) => e.stopPropagation()}>
        <div className={styles.mHead}>
          <div>
            <h2 className={styles.mTitle}>Add unavailable days</h2>
            <p className={styles.mSub}>Pick the days you’re not available. No one can book you on these days.</p>
          </div>
          <button type="button" className={styles.mClose} aria-label="Close" onClick={onClose}><X size={14} /></button>
        </div>
        <div className={styles.cal}>
          <div className={styles.calHead}>
            <button type="button" aria-label="Previous month" disabled={year === 2026 && month === 9} onClick={() => (month === 0 ? (setMonth(11), setYear(year - 1)) : setMonth(month - 1))}><CaretLeft size={11} /></button>
            <b>{`${MONTHS[month]} ${year}`}</b>
            <button type="button" aria-label="Next month" onClick={() => (month === 11 ? (setMonth(0), setYear(year + 1)) : setMonth(month + 1))}><CaretRight size={11} /></button>
          </div>
          <div className={styles.calGrid}>
            {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => <span key={d} className={styles.dow}>{d}</span>)}
            {cells.map((d, i) => {
              if (d === null) return <span key={`b${i}`} />;
              const s = iso(year, month, d);
              const off = blocked(s);
              const end = s === lo || s === hi;
              const mid = lo && hi && s > lo && s < hi;
              return (
                <button
                  key={s}
                  type="button"
                  aria-label={`${MON3[month]} ${d}`}
                  disabled={off}
                  className={[styles.day, end ? styles.dayEnd : '', mid ? styles.dayMid : ''].join(' ')}
                  onClick={() => pick(s)}
                >{d}</button>
              );
            })}
          </div>
          {firstBlock && <p className={styles.calNote}>{`${MON3[Number(firstBlock.from.slice(5, 7)) - 1]} ${Number(firstBlock.from.slice(8))}–${Number(firstBlock.to.slice(8))} is already unavailable (${firstBlock.title})`}</p>}
        </div>
        {lo && hi && (
          <div className={styles.summary}><CalendarBlank size={11} />{days === 1 ? `${nice(lo)} · 1 day unavailable` : `${nice(lo)} – ${nice(hi)} · ${days} days unavailable`}</div>
        )}
        <label className={styles.noteLbl}>
          <span>Note for yourself (optional)</span>
          <input aria-label="Note for yourself (optional)" className={styles.noteIn} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Goa shoot" />
        </label>
        {clash.length > 0 && (
          <div className={styles.warn}>
            <p className={styles.warnTitle}><Warning size={11} />{`${clash.length} booked ${clash.length === 1 ? 'call falls' : 'calls fall'} on these days`}</p>
            {clash.map((b) => <p key={b.name} className={styles.warnRow}><b>{b.name}</b><span>{b.when}</span></p>)}
            <p className={styles.warnText}>These calls stay booked. If you can’t make one, cancel it from Upcoming — they’ll get your booking link to pick another time.</p>
          </div>
        )}
        <div className={styles.mActions}>
          <button type="button" className={styles.mCancel} onClick={onClose}>Cancel</button>
          <button
            type="button"
            className={styles.mGo}
            disabled={!lo}
            onClick={() => lo && hi && onAdd({ id: `u${Date.now()}`, from: lo, to: hi, title: note.trim() || 'Unavailable' })}
          >Add unavailable days</button>
        </div>
      </div>
    </div>
  );
}

/* ---------- page ---------- */
const cloneWeek = (w: Week): Week => JSON.parse(JSON.stringify(w));
const dateBadge = (u: Unavailable) => {
  const [, fm, fd] = u.from.split('-').map(Number);
  const [, , td] = u.to.split('-').map(Number);
  return { mon: MON3[fm - 1].toUpperCase(), days: u.from === u.to ? `${fd}` : `${fd}–${td}` };
};

export function Availability() {
  const [week, setWeek] = useState<Week>(() => cloneWeek(DEFAULT_WEEK));
  const [zone, setZone] = useState('Asia/Kolkata (IST)');
  const [rules, setRules] = useState({ ...RULE_DEFAULTS });
  const [unavail, setUnavail] = useState<Unavailable[]>(DEFAULT_UNAVAILABLE);
  const [dirty, setDirty] = useState(false);
  const [adding, setAdding] = useState<DayName | null>(null);
  const [draft, setDraft] = useState<Range>({ start: 0, end: 0 });
  const [copying, setCopying] = useState<DayName | null>(null);
  const [modal, setModal] = useState(false);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [pending, setPending] = useState<(() => void) | null>(null);
  const [tab, setTab] = useState<'availability' | 'pricing'>('availability');
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  const touch = () => { setDirty(true); setSaved(false); };

  function startAdd(d: DayName) {
    const last = week[d].ranges[week[d].ranges.length - 1];
    const start = Math.min(last ? last.end + 60 : 10 * 60, 22 * 60);
    setDraft({ start, end: Math.min(start + 120, 23 * 60 + 30) });
    setAdding(d);
  }
  const draftBad = (d: DayName) => draft.end <= draft.start || week[d].ranges.some((r) => overlaps(r, draft));
  function confirmAdd(d: DayName) {
    if (draftBad(d)) return;
    setWeek((w) => ({ ...w, [d]: { ...w[d], ranges: sortRanges([...w[d].ranges, draft]) } }));
    setAdding(null);
    touch();
  }
  function toggleDay(d: DayName) {
    setWeek((w) => (w[d].on ? { ...w, [d]: { on: false, ranges: [] } } : { ...w, [d]: { on: true, ranges: [{ start: 10 * 60, end: 18 * 60 }] } }));
    if (adding === d) setAdding(null);
    touch();
  }
  function applyCopy(src: DayName, targets: DayName[]) {
    setWeek((w) => {
      const n = cloneWeek(w);
      targets.forEach((t) => { n[t] = { on: true, ranges: w[src].ranges.map((r) => ({ ...r })) }; });
      return n;
    });
    setCopying(null);
    touch();
  }
  function save(then?: () => void) {
    setSaving(true);
    setTimeout(() => { // mocked network call: C40 shows "Saving…" before C40b
      try { localStorage.setItem('creators.bookingsSetup', '1'); } catch { /* ignore */ }
      setSaving(false);
      setDirty(false);
      setSaved(true);
      then?.();
    }, 700);
  }
  function discard() {
    setWeek(cloneWeek(DEFAULT_WEEK));
    setRules({ ...RULE_DEFAULTS });
    setUnavail(DEFAULT_UNAVAILABLE);
    setAdding(null);
    setCopying(null);
    setDirty(false);
    const go = pending;
    setPending(null);
    go?.();
  }
  function pickTab(t: 'availability' | 'pricing') {
    if (t === tab) return;
    const go = () => setTab(t);
    if (dirty) setPending(() => go); else go();
  }
  // Any in-app link (back link, sidebar) asks first when there are unsaved edits.
  function guardLinks(e: React.MouseEvent) {
    const a = (e.target as HTMLElement).closest('a');
    const href = a?.getAttribute('href');
    if (!dirty || !href?.startsWith('/')) return;
    e.preventDefault();
    setPending(() => () => navigate(href));
  }
  async function copyLink() {
    try { await navigator.clipboard.writeText('creator.link/aisha'); } catch { /* ignore */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className={styles.layout} onClickCapture={guardLinks}>
      <Sidebar current="Bookings" />
      <main className={styles.main}>
        <Link to="/app/bookings" className={styles.back} aria-label="Back to Bookings"><ArrowLeft size={11} />Bookings</Link>
        <div className={styles.head}>
          <div>
            <h1 className={styles.h1}>Availability &amp; pricing</h1>
            <p className={styles.sub}>Set when people can book you, and what your calls cost.</p>
          </div>
          <div className={styles.headRight}>
            <label className={styles.zone}>
              <Globe size={12} />
              <select aria-label="Time zone" value={zone} onChange={(e) => { setZone(e.target.value); touch(); }}>
                {['Asia/Kolkata (IST)', 'Asia/Dubai (GST)', 'Europe/London (GMT)', 'America/New_York (EST)'].map((z) => <option key={z}>{z}</option>)}
              </select>
              <CaretDown size={10} />
            </label>
            <button type="button" className={styles.save} disabled={!dirty || saving} aria-busy={saving} onClick={() => save()}>{saving ? 'Saving…' : 'Save availability'}</button>
          </div>
        </div>

        <div className={styles.tabs} role="tablist">
          <button type="button" role="tab" aria-selected={tab === 'availability'} className={styles.tab} onClick={() => pickTab('availability')}><CalendarBlank size={16} />Availability</button>
          <button type="button" role="tab" aria-selected={tab === 'pricing'} className={styles.tab} onClick={() => pickTab('pricing')}><CurrencyCircleDollar size={16} />Pricing</button>
        </div>

        {tab === 'pricing' && <p className={styles.soon}>Pricing settings are not part of the supplied design yet.</p>}
        <div className={styles.cols} hidden={tab !== 'availability'}>
          <section className={styles.card}>
            <h2 className={styles.cardTitle}>Weekly hours</h2>
            <p className={styles.cardSub}>Set when you’re free. Fans and brands book from these hours — you approve every request. Brand calls follow your AI agent’s hours while it’s on.</p>
            <div className={styles.days}>
              {DAYS.map((d) => {
                const s = week[d];
                return (
                  <div key={d} className={styles.day7} data-testid={`day-${d}`}>
                    <label className={styles.dayName}>
                      <input type="checkbox" checked={s.on} aria-label={d} onChange={() => toggleDay(d)} />
                      <span className={s.on ? '' : styles.dim}>{d}</span>
                    </label>
                    <div className={styles.slots}>
                      {!s.on && <span className={styles.unav}>Unavailable</span>}
                      {s.on && (
                        <div className={styles.chipRow}>
                          {s.ranges.map((r) => <span key={r.start} className={styles.chip}>{fmtRange(r)}</span>)}
                          {adding !== d && <button type="button" className={styles.plus} aria-label="Add hours" onClick={() => startAdd(d)}><Plus size={11} /></button>}
                        </div>
                      )}
                      {adding === d && (
                        <div className={styles.editor}>
                          <TimeSelect label="Start time" value={draft.start} ranges={s.ranges} onChange={(v) => setDraft((x) => ({ start: v, end: Math.max(x.end, v + 30) }))} />
                          <span className={styles.dash}>–</span>
                          <TimeSelect label="End time" value={draft.end} ranges={s.ranges} onChange={(v) => setDraft((x) => ({ ...x, end: v }))} />
                          <button type="button" className={styles.ok} aria-label="Confirm hours" disabled={draftBad(d)} onClick={() => confirmAdd(d)}><Check size={12} weight="bold" /></button>
                          <button type="button" className={styles.no} aria-label="Cancel hours" onClick={() => setAdding(null)}><X size={11} /></button>
                        </div>
                      )}
                    </div>
                    <div className={styles.copyWrap}>
                      <button type="button" className={styles.copyBtn} onClick={() => setCopying(copying === d ? null : d)}>Copy</button>
                      {copying === d && <CopyPopover week={week} source={d} onCancel={() => setCopying(null)} onApply={(t) => applyCopy(d, t)} />}
                    </div>
                  </div>
                );
              })}
            </div>
            <p className={styles.info}><ShieldCheck size={12} />Changes to your hours only apply to new bookings — calls already booked won’t change. Every request needs your approval, and unanswered requests expire after 48h or 2h before the call.</p>
          </section>

          <aside className={styles.side}>
            <section className={styles.card}>
              <h2 className={styles.cardTitle}>Unavailable days</h2>
              <p className={styles.cardSub}>No one can book you on these days. If your AI agent is on, it still takes brand calls.</p>
              {unavail.map((u) => {
                const b = dateBadge(u);
                return (
                  <div key={u.id} className={styles.unItem}>
                    <span className={styles.unDate}><small>{b.mon}</small><b>{b.days}</b></span>
                    <span className={styles.unText}><b>{u.title}</b><small>Unavailable all day</small></span>
                    <button type="button" aria-label={`Remove ${u.title}`} className={styles.unX} onClick={() => { setUnavail((x) => x.filter((y) => y.id !== u.id)); touch(); }}><X size={11} /></button>
                  </div>
                );
              })}
              <button type="button" className={styles.addUn} onClick={() => setModal(true)}>Add unavailable days</button>
            </section>

            <section className={styles.card}>
              <h2 className={styles.cardTitle}>Booking rules</h2>
              <p className={styles.cardSub}>Recommended settings — most creators keep these.</p>
              {([
                ['Break between calls', 'gap', GAP_OPTIONS],
                ['Notice before a booking', 'notice', NOTICE_OPTIONS],
                ['Book up to', 'ahead', AHEAD_OPTIONS],
              ] as const).map(([label, key, opts]) => (
                <label key={key} className={styles.rule}>
                  <span>{label}</span>
                  <select aria-label={label} value={rules[key]} onChange={(e) => { setRules({ ...rules, [key]: e.target.value }); touch(); }}>
                    {opts.map((o) => <option key={o}>{o}</option>)}
                  </select>
                </label>
              ))}
              <button type="button" className={styles.reset} onClick={() => { setRules({ ...RULE_DEFAULTS }); touch(); }}>Reset to recommended</button>
            </section>

            <section className={styles.card}>
              <h2 className={styles.cardTitle}>Barter collaborations</h2>
              <p className={styles.cardSub}>Whether brands can offer you a product-exchange deal instead of a paid one — based on your Instagram follower count.</p>
              <p className={styles.barterOk}><i />Available to you — under 10,000 Instagram followers</p>
              <p className={styles.cardSub}>AI never takes a barter call, even if your AI agent is on. You’ll handle those yourself.</p>
            </section>
          </aside>
        </div>
      </main>

      <div className={styles.pill}>
        <Globe size={13} />
        <span className={styles.pillText}><small>Your booking page</small><b>creator.link/aisha</b></span>
        <button type="button" className={styles.pillCopy} onClick={copyLink}>{copied ? 'Copied' : 'Copy'}</button>
        <a className={styles.pillOpen} href="https://creator.link/aisha" target="_blank" rel="noreferrer"><ArrowUpRight size={11} />Open</a>
      </div>

      {modal && <UnavailableModal existing={unavail} onClose={() => setModal(false)} onAdd={(u) => { setUnavail((x) => [...x, u]); setModal(false); touch(); }} />}
      {pending && (
        <div className={styles.overlay} role="presentation" onClick={() => setPending(null)}>
          <div className={styles.unsaved} role="dialog" aria-modal="true" aria-label="Save changes to availability?" onClick={(e) => e.stopPropagation()}>
            <h2 className={styles.mTitle}>Save changes to availability?</h2>
            <p className={styles.uBody}>You changed your weekly hours. If you leave now, these changes won't be saved.</p>
            <div className={styles.uRow}>
              <button type="button" className={styles.uDiscard} onClick={discard}>Discard</button>
              <button type="button" className={styles.uSave} onClick={() => { const go = pending; setPending(null); save(go); }}>Save and leave</button>
            </div>
            <button type="button" className={styles.uKeep} onClick={() => setPending(null)}>Keep editing</button>
          </div>
        </div>
      )}
      {saved && <div className={styles.toast} role="status"><Check size={14} weight="bold" />Availability saved · Your booked calls stay as they are</div>}
    </div>
  );
}
