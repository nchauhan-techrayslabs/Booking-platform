import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarCheck, Sparkle } from '@phosphor-icons/react';
import { Sidebar } from '../../components/layout/Sidebar';
import styles from './BookingsIntro.module.css';

function HeroArt() {
  return (
    <div className={styles.art} aria-hidden>
      <span className={[styles.ring, styles.r1].join(' ')} />
      <span className={[styles.ring, styles.r2].join(' ')} />
      <span className={[styles.ring, styles.r3].join(' ')} />
      <div className={styles.reqCard}>
        <div className={styles.reqTop}>
          <span className={styles.reqAvatar}>P</span>
          <span className={styles.reqInfo}><b>Priya Sharma</b><small>Video · 30 min · Thu 4:00 PM</small></span>
          <b className={styles.reqPrice}>₹1,500</b>
        </div>
        <div className={styles.reqBtns}><span>Decline</span><span className={styles.accept}>Accept</span></div>
      </div>
      <span className={styles.pill}><Sparkle size={9} weight="fill" /> Nike wants a collab call</span>
    </div>
  );
}

export function BookingsIntro() {
  return (
    <div className={styles.layout}>
      <Sidebar current="Bookings" />
      <main className={styles.main}>
        <header className={styles.head}>
          <h1 className={styles.title}>Bookings</h1>
          <p className={styles.sub}>Get booked for 1:1 calls by fans and brands.</p>
        </header>

        <section className={styles.hero}>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>BOOKINGS · 1:1 CALLS</p>
            <h2 className={styles.heroTitle}>Get paid for your time, <br />and let brands come to you</h2>
            <p className={styles.heroText}>Fans book paid video or voice calls with you. Brands book calls to talk collabs. You set the hours and prices — and approve every request.</p>
            <Link to="/app/availability" className={styles.cta}>Set up bookings <ArrowUpRight size={14} /></Link>
            <p className={styles.note}>Takes about 3 minutes. Nothing goes live until you share your link.</p>
          </div>
          <HeroArt />
        </section>

        <section className={styles.steps}>
          <div className={styles.stepsHead}>
            <span className={styles.stepsTitle}>GET STARTED · 2 STEPS + 2 s OPTIONAL</span>
            <span className={styles.progress}><i /><i /><span>0 of 2 done</span></span>
          </div>
          <div className={styles.stepsBody}>
            <div className={styles.step}>
              <span className={styles.num}>1</span>
              <h3 className={styles.stepTitle}>Set your hours &amp; prices</h3>
              <p className={styles.stepText}>Pick when people can book you and what each call costs — all on one page.</p>
              <Link to="/app/availability" className={styles.stepBtn}><CalendarCheck size={12} /> Set hours &amp; prices</Link>
            </div>
            <div className={[styles.step, styles.stepRight].join(' ')}>
              <span className={styles.num}>2</span>
              <h3 className={styles.stepTitle}>Let AI take brand calls <span className={styles.optional}>Optional</span></h3>
              <p className={styles.stepText}>Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary.</p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
