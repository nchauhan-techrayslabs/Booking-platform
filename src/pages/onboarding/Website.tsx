import { useState, type CSSProperties } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Image as ImageIcon, LinkSimple, PaperPlaneTilt, PushPin, SealCheck } from '@phosphor-icons/react';
import { Button } from '../../components/Button';
import { useAuth } from '../../auth/AuthContext';
import styles from './Website.module.css';

const COLORS = [
  { name: 'Purple', value: '#592eff' },
  { name: 'Charcoal', value: '#0a0a0a' },
  { name: 'Orange', value: '#ff4d00' },
  { name: 'Red', value: '#e8281e' },
] as const;
const FONTS = [
  { name: 'Geist', family: "'Geist', system-ui, sans-serif" },
  { name: 'Figtree', family: "'Figtree', system-ui, sans-serif" },
  { name: 'DM Sans', family: "'DM Sans', system-ui, sans-serif" },
  { name: 'Urbanist', family: "'Urbanist', system-ui, sans-serif" },
] as const;
const TABS = ['All', 'Members Only', 'Public'] as const;
const HIGHLIGHTS = ['Yoga', 'Recipes', 'Studio', 'Q&A', 'Travel', 'Tips'];

function Grid({ cells }: { cells: number }) {
  return (
    <div className={styles.grid} data-cells={cells}>
      {Array.from({ length: cells }, (_, i) => (
        <div key={i} className={styles.cell}><ImageIcon size={10} aria-hidden /></div>
      ))}
    </div>
  );
}

function SitePreview({ accent, font }: { accent: string; font: string }) {
  const [tab, setTab] = useState<(typeof TABS)[number]>('All');
  const { user } = useAuth();
  const handle = user?.username ?? 'aanya';
  const vars = { '--accent': accent, fontFamily: font } as CSSProperties;
  return (
    <div className={styles.browser}>
      <div className={styles.chrome}>
        <span className={styles.dot} /><span className={styles.dot} /><span className={styles.dot} />
        <span className={styles.url}>{`creators.app/${handle}`}</span>
      </div>
      <div className={styles.site} style={vars} data-testid="site-preview">
        <div className={styles.siteHeader}>
          <div className={styles.siteNav}>
            <span className={styles.navActive}>Home</span>
            <span>Exclusive</span>
          </div>
          <div className={styles.siteActions}>
            <span>Log In</span>
            <span className={styles.join}>Join</span>
            <PaperPlaneTilt size={12} aria-hidden />
          </div>
        </div>
        <div className={styles.cols}>
          <aside className={styles.profile}>
            <div className={styles.cover} />
            <div className={styles.avatar}>{user?.photo && <img src={user.photo} alt="" />}</div>
            <p className={styles.name}>Maya Chen<SealCheck size={9} weight="regular" aria-hidden /></p>
            <p className={styles.bio}>Yoga teacher &amp; wellness coach · slow living advocate. Sharing what’s helping me build a life that feels good, one mindful step at a time <b>see more</b></p>
            <div className={styles.profileBtns}>
              <span className={styles.enquiry}>Send Enquiry</span>
              <span className={styles.connect}>Connect ⌄</span>
            </div>
            <div className={styles.highlights}>
              <p className={styles.hTitle}>Highlights</p>
              <div className={styles.hRow}>
                {HIGHLIGHTS.map((h) => (
                  <span key={h} className={styles.hItem}><i />{h}</span>
                ))}
              </div>
            </div>
          </aside>

          <section className={styles.feed}>
            <div className={styles.tabs}>
              {TABS.map((t) => (
                <button key={t} type="button" aria-pressed={tab === t} className={[styles.tab, tab === t ? styles.tabOn : ''].join(' ')} onClick={() => setTab(t)}>{t}</button>
              ))}
            </div>
            <p className={styles.recent}>Recent</p>
            <p className={styles.meta}><PushPin size={9} aria-hidden /> Pinned · 1h ago</p>
            <Grid cells={5} />
            <p className={styles.postTitle}>Sunday market haul + what’s in my studio bag this week</p>
            <p className={styles.meta}>2h ago</p>
            <p className={styles.postBody}>Three things I wish someone told me before my first year of teaching yoga: your body will not look like your students’ bodies, rest is a practice not a reward, and the… <b>see more</b></p>
            <p className={styles.meta}>5h ago</p>
            <Grid cells={3} />
            <p className={styles.postTitle}>Studio shoot</p>
            <p className={styles.meta}>18h ago</p>
          </section>

          <aside className={styles.side}>
            <div className={styles.event}>
              <span className={styles.eventTag}>UPCOMING EVENT</span>
              <p className={styles.eventTitle}>Live Q&amp;A: Building a Slow Morning Routine</p>
              <p className={styles.eventWhen}>Sun, Aug 24 · 7:00 PM</p>
              <span className={styles.reminder}>Set Reminder</span>
            </div>
            <div className={styles.subsHead}><b>Subscriptions</b><span>View all ›</span></div>
            {[
              { n: 'Community', p: '₹199', d: 'Community posts & Lives' },
              { n: 'Inner Circle', p: '₹599', d: 'Everything + 1:1 access' },
            ].map((s) => (
              <div key={s.n} className={styles.plan}>
                <p className={styles.planName}>{s.n}</p>
                <p className={styles.planPrice}>{s.p}<small> /mo</small></p>
                <p className={styles.planDesc}>{s.d}</p>
                <span className={styles.subscribe}>Subscribe</span>
              </div>
            ))}
          </aside>
        </div>
      </div>
    </div>
  );
}

export function Website() {
  const navigate = useNavigate();
  const [color, setColor] = useState<(typeof COLORS)[number]['name']>('Purple');
  const [font, setFont] = useState<(typeof FONTS)[number]['name']>('Geist');
  const accent = COLORS.find((c) => c.name === color)!.value;
  const family = FONTS.find((f) => f.name === font)!.family;
  const done = () => navigate('/app/bookings');

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Here's your website</h1>
      <p className={styles.subtitle}>Preview and customize the look — you can always change this later.</p>

      <div className={styles.layout}>
        <div className={styles.left}>
          <SitePreview accent={accent} font={family} />
          <div className={styles.ctas}>
            <Button className={styles.complete} onClick={done}>Complete Building the Website</Button>
            <Button variant="secondary" className={styles.skip} onClick={done}>Skip to Dashboard</Button>
          </div>
        </div>

        <div className={styles.right}>
          <section className={styles.panel}>
            <h2 className={styles.panelTitle}>Make it yours</h2>
            <p className={styles.panelSub}>Pick a look for your site. You can change this anytime.</p>
            <p className={styles.label}>Color</p>
            <div className={styles.swatches}>
              {COLORS.map((c) => (
                <button key={c.name} type="button" className={styles.swatchBtn} aria-pressed={color === c.name} aria-label={c.name} onClick={() => setColor(c.name)}>
                  <span className={[styles.swatch, color === c.name ? styles.swatchOn : ''].join(' ')}><i style={{ background: c.value }} /></span>
                  <span className={styles.swatchName}>{c.name}</span>
                </button>
              ))}
            </div>
            <p className={styles.label}>Font</p>
            <div className={styles.fonts}>
              {FONTS.map((f) => (
                <button key={f.name} type="button" className={[styles.fontRow, font === f.name ? styles.fontOn : ''].join(' ')} aria-pressed={font === f.name} onClick={() => setFont(f.name)}>
                  <span className={styles.aa} style={{ fontFamily: f.family }}>Aa</span>
                  <span style={{ fontFamily: f.family }}>{f.name}</span>
                </button>
              ))}
            </div>
          </section>
          <section className={styles.perks}>
            <p><ImageIcon size={19} aria-hidden /><span>Post exclusive content for your subscribers</span></p>
            <p><CreditCard size={19} aria-hidden /><span>Sell memberships &amp; one-off unlocks</span></p>
            <p><LinkSimple size={19} aria-hidden /><span>Replace every other bio link with this one</span></p>
          </section>
        </div>
      </div>
    </div>
  );
}
