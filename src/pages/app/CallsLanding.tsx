import { useState } from 'react';
import { Check } from '@phosphor-icons/react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowUpRight, CalendarBlank, CaretRight, ClockClockwise, Clock, DotsThree, Phone, Sparkle, VideoCamera, Broadcast, Info, Bell, Check as CheckIcon, Wallet, Link as LinkIcon, Plus,
} from '@phosphor-icons/react';
import { CallNotification } from '../../components/CallNotification';
import { Sidebar } from '../../components/layout/Sidebar';
import { DeclineModal } from './DeclineModal';
import { RequestPanel } from './RequestPanel';
import styles from './CallsLanding.module.css';

type Kind = 'Video' | 'Voice';
interface Request { id: string; name: string; handle: string; note: string; kind: Kind; mins: number; price: string; respond: string; when: string; conflict?: string; quote?: string; since: string; message: string }
interface Upcoming { id: string; name: string; dow: string; day: string; today?: boolean; meta: string; starts?: string; details?: boolean }

const REQUESTS: Request[] = [
  { id: 'r1', name: 'Priya Sharma', handle: '@priya.wellness', note: 'First-time booking', kind: 'Video', mins: 30, price: '₹1,500', respond: 'Respond in 22h', when: 'Thu, Oct 8 · 4:00 – 4:30 PM', conflict: '1 other request for this time · the first one you accept gets the slot', since: 'Aug 2026', message: 'Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit.' },
  { id: 'r2', name: 'Rohan Mehta', handle: '@rohan.lifts', note: 'Booked 2 calls before', kind: 'Voice', mins: 15, price: '₹800', respond: 'Respond in 40h', when: 'Fri, Oct 9 · 11:00 – 11:15 AM', quote: 'Quick fitness Q&A, following up on your last reel.', since: 'Mar 2026', message: 'Quick fitness Q&A, following up on your last reel.' },
];
const UPCOMING: Upcoming[] = [
  { id: 'u1', name: 'Kabir Singh', dow: 'TODAY', day: '5', today: true, meta: '4:00 – 4:30 PM · Video · 30 min · ₹1,500', starts: 'Starts in 2h 15m' },
  { id: 'u2', name: 'Ananya Rao', dow: 'WED', day: '7', meta: '6:00 – 6:15 PM · Voice · 15 min · ₹800', details: true },
  { id: 'u3', name: 'Meera Iyer', dow: 'SAT', day: '10', meta: '12:00 – 12:30 PM · Video · 30 min · ₹1,500', details: true },
];
const STATS = ['Total live streams', 'Total video calls', 'Total audio calls', 'Total bookings'];

const initials = (n: string) => n[0];
const kindIcon = (k: Kind) => (k === 'Video' ? <VideoCamera size={9} /> : <Phone size={9} />);

export function CallsLanding() {
  const [sp] = useSearchParams();
  const callState = sp.get('call') === 'live' ? 'live' : sp.get('call') === 'soon' ? 'soon' : 'later';
  const [requests, setRequests] = useState(REQUESTS);
  const [upcoming, setUpcoming] = useState(UPCOMING);
  const [declining, setDeclining] = useState<Request | null>(null);
  const [viewing, setViewing] = useState<Request | null>(null);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [cancelled, setCancelled] = useState(false);
  const [after, setAfter] = useState(false);
  const [tab, setTab] = useState<'Brands' | 'Fans'>('Fans');
  // Figma C23/C36 (request panel open / decline modal) add the Brands|Fans tabs, brand-call button and booking-link card; C1/C50 don't.
  const extras = !!viewing || !!declining;
  const [declined, setDeclined] = useState<{ req: Request; index: number } | null>(null);

  function accept(r: Request) {
    setRequests((rs) => rs.filter((x) => x.id !== r.id));
    const [dow, rest] = r.when.split(', ');
    const [date, time] = rest.split(' · ');
    setUpcoming((u) => [...u, {
      id: r.id, name: r.name, dow: dow.toUpperCase(), day: date.split(' ')[1],
      meta: `${time} · ${r.kind} · ${r.mins} min · ${r.price}`, details: true,
    }]);
  }
  function confirmDecline() {
    if (!declining) return;
    const index = requests.findIndex((x) => x.id === declining.id);
    setDeclined({ req: declining, index });
    setRequests((rs) => rs.filter((x) => x.id !== declining.id));
    setAfter(true);
    setDeclining(null);
  }
  function undoDecline() {
    if (!declined) return;
    const { req, index } = declined;
    setRequests((rs) => [...rs.slice(0, index), req, ...rs.slice(index)]);
    setDeclined(null);
    setAfter(false);
  }
  const summary = (r: Request) => {
    const [day, time] = r.when.split(' · ');
    return `${day} · ${time.split(' – ')[0].replace(/ (AM|PM)$/, '')} ${time.slice(-2)} · ${r.kind} · ${r.mins} min · ${r.price}`;
  };

  return (
    <div className={styles.layout}>
      <Sidebar current="Bookings" />
      <main className={styles.main}>
        <header className={styles.head}>
          <div className={styles.headText}>
            <h1 className={styles.title}>Bookings</h1>
            <p className={styles.sub}>Manage 1:1 call requests from fans and brands, and your upcoming calls.</p>
          </div>
          <div className={styles.headBtns}>
            <Link to="/app/availability" className={styles.manage}><CalendarBlank size={12} /> Manage availability &amp; Pricing</Link>
            {extras && <button type="button" className={styles.brandCall}><Plus size={12} weight="bold" /> Schedule a brand call</button>}
          </div>
        </header>

        <section className={styles.stats}>
          {STATS.map((s) => (
            <div key={s} className={styles.stat}>
              <div className={styles.statBox}>
                <span className={styles.statLabel}><Broadcast size={11} className={styles.statIcon} />{s}</span>
                <b className={styles.statValue}>1,000</b>
              </div>
              <p className={styles.delta}><ArrowUpRight size={12} /><b>+12</b> from last week</p>
            </div>
          ))}
        </section>

        <div className={styles.cols}>
          <div className={styles.left}>
            {extras && (
              <div className={styles.seg} role="tablist">
                {(['Brands', 'Fans'] as const).map((t) => (
                  <button key={t} type="button" role="tab" aria-selected={tab === t} className={tab === t ? styles.segOn : styles.segOff} onClick={() => setTab(t)}>{t}</button>
                ))}
              </div>
            )}
            <Link to="#" className={styles.past} onClick={(e) => e.preventDefault()}>Past calls <CaretRight size={9} /></Link>

            <section className={styles.block}>
              <div className={styles.blockHead}>
                <span className={styles.blockTitle}>NEEDS YOUR RESPONSE <i data-testid="needs-count">{requests.length}</i></span>
                <span className={styles.blockHint}>Unanswered requests expire after 48h, or 2h before the call.</span>
              </div>
              {requests.map((r) => (
                <article key={r.id} className={styles.req}>
                  <div className={styles.reqTop}>
                    <span className={styles.avatar}>{initials(r.name)}</span>
                    <div className={styles.who}>
                      <p className={styles.nameRow}>
                        <b>{r.name}</b>
                        <span className={styles.kind}>{kindIcon(r.kind)} {r.kind} · {r.mins} min</span>
                      </p>
                      <p className={styles.handle}>{r.handle} · {r.note}</p>
                    </div>
                    <div className={styles.priceCol}>
                      <b className={styles.price}>{r.price}</b>
                      <span className={styles.respond}><ClockClockwise size={9} />{r.respond}</span>
                    </div>
                  </div>
                  <p className={styles.when}><CalendarBlank size={11} />{r.when}</p>
                  {after && r.quote && <p className={styles.quote}>{`“${r.quote}”`}</p>}
                  {r.conflict && <p className={styles.conflict}><Info size={9} />{r.conflict}</p>}
                  <div className={styles.reqFoot}>
                    <button type="button" className={styles.view} onClick={() => setViewing(r)}>View details <CaretRight size={9} /></button>
                    <div className={styles.btns}>
                      <button type="button" className={styles.decline} onClick={() => setDeclining(r)}>Decline</button>
                      <button type="button" className={styles.accept} onClick={() => accept(r)}>{after && <CheckIcon size={10} weight="bold" />}Accept</button>
                    </div>
                  </div>
                </article>
              ))}
            </section>

            <section className={styles.block}>
              <div className={styles.blockHead}>
                <span className={styles.blockTitle}>UPCOMING <i data-testid="upcoming-count">{upcoming.length}</i></span>
              </div>
              <div className={styles.list}>
                {upcoming.map((u) => (
                  <div key={u.id} className={styles.row}>
                    <div className={[styles.tile, u.today ? styles.tileToday : ''].join(' ')}><small>{u.dow}</small><b>{u.day}</b></div>
                    <span className={styles.avatar}>{initials(u.name)}</span>
                    <div className={styles.who}>
                      <p className={styles.rowName}>{u.name}</p>
                      <p className={styles.rowMeta}>{u.meta}</p>
                    </div>
                    {u.today && callState === 'later' && u.starts && <span className={styles.starts}><Clock size={10} />{u.starts}</span>}
                    {u.today && callState === 'soon' && (<>
                      <span className={styles.soonChip}><Clock size={10} />Starts in 8 min</span>
                      <button type="button" className={styles.joinDark}><VideoCamera size={11} />Join</button>
                    </>)}
                    {u.today && callState === 'live' && (<>
                      <span className={styles.liveChip}><i />Live</span>
                      <button type="button" className={styles.joinRed}><VideoCamera size={11} />Join now</button>
                    </>)}
                    {u.details && <button type="button" className={styles.details}>Details</button>}
                    <div className={styles.moreWrap} onKeyDown={(e) => { if (e.key === 'Escape') setMenuFor(null); }}>
                      <button type="button" className={styles.more} aria-label="More" aria-haspopup="menu" aria-expanded={menuFor === u.id} onClick={() => setMenuFor(menuFor === u.id ? null : u.id)}><DotsThree size={16} weight="bold" /></button>
                      {menuFor === u.id && (
                        <div className={styles.menu} role="menu">
                          <button type="button" role="menuitem" className={styles.menuDanger} autoFocus onClick={() => { setUpcoming([]); setMenuFor(null); setCancelled(true); }}>Cancel all upcoming calls</button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <aside className={styles.right}>
            {after && (
              <>
                <div className={styles.mini}>
                  <div className={styles.miniCard}>
                    <Bell size={12} /><p>Needs your response</p><b>03</b><small>2 from fans · 2 from brands</small>
                  </div>
                  <div className={styles.miniCard}>
                    <CalendarBlank size={12} /><p>Upcoming this week</p><b>05</b><small>Next: Today, 4:00 PM</small>
                  </div>
                </div>
                <div className={styles.earned}>
                  <p><Wallet size={11} /> Earned from calls · Oct</p>
                  <b>₹24,300</b>
                  <small>+18% vs September</small>
                </div>
              </>
            )}
            <div className={styles.next}>
              <div className={styles.nextTop}>
                {callState === 'live' ? <span className={styles.nextPill}>Live now</span> : <span className={styles.nextPill}>Next call</span>}
                <span>{callState === 'live' ? 'Started 2 min ago' : callState === 'soon' ? 'in 8 min' : 'in 2h 15m'}</span>
              </div>
              <div className={styles.nextWho}>
                <span className={styles.nextAvatar}>K</span>
                <div><p className={styles.nextName}>Kabir Singh</p><p className={styles.nextMeta}>Today · 4:00 PM · Video · 30 min</p></div>
              </div>
              {callState === 'later' && <div className={styles.opens}>Opens at 3:50 PM</div>}
              {callState === 'soon' && <button type="button" className={styles.joinCall}>Join call</button>}
              {callState === 'live' && <button type="button" className={styles.joinNowBig}>Join now</button>}
              <p className={styles.joinHint}>{callState === 'later' ? 'You can join 10 minutes before the call.' : callState === 'soon' ? 'Check your camera and mic in the lobby before Kabir joins.' : 'Kabir is waiting for you.'}</p>
            </div>
            <div className={styles.ai}>
              <Sparkle size={12} />
              <p>Your AI agent spoke with 2 brands — Zomato and Lenskart</p>
              <a href="#" className={styles.viewAll} onClick={(e) => e.preventDefault()}>View all <CaretRight size={9} /></a>
            </div>
            {extras && (
              <div className={styles.link}>
                <h3>Your booking link</h3>
                <p>One link for everyone — bio, stories, emails, media kit. Fans and brands book from the same page, and it tells us who they are when booking.</p>
                <div className={styles.linkRow}><LinkIcon size={13} /><span>creator.link/aisha</span><button type="button" onClick={() => navigator.clipboard?.writeText('creator.link/aisha')}>Copy</button></div>
                <a href="#" className={styles.preview} onClick={(e) => e.preventDefault()}><ArrowUpRight size={11} /> Preview booking page</a>
              </div>
            )}
          </aside>
        </div>
      </main>
      <CallNotification />
      {viewing && (
        <RequestPanel
          req={viewing}
          onClose={() => setViewing(null)}
          onAccept={() => { accept(viewing); setViewing(null); }}
          onDecline={() => { setDeclining(viewing); setViewing(null); }}
        />
      )}
      <DeclineModal
        key={declining?.id ?? 'none'}
        target={declining ? { firstName: declining.name.split(' ')[0], summary: summary(declining), price: declining.price } : null}
        onCancel={() => setDeclining(null)}
        onConfirm={confirmDecline}
      />
      {cancelled && (
        <div className={styles.toast} role="status">
          <Check size={12} weight="bold" />
          <span>All upcoming calls cancelled</span>
          <button type="button" onClick={() => setCancelled(false)}>Dismiss</button>
        </div>
      )}
      {declined && (
        <div className={styles.toast} role="status">
          <Check size={12} weight="bold" />
          <span>{`Request declined · ${declined.req.name.split(' ')[0]} is refunded ${declined.req.price}`}</span>
          <button type="button" onClick={undoDecline}>Undo</button>
        </div>
      )}
    </div>
  );
}
