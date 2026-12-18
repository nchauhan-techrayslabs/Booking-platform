import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { VideoCamera, X } from '@phosphor-icons/react';
import styles from './CallNotification.module.css';

// Mocked "next call": ?notify=soon (10 min away), ?notify=live (started) or ?callIn=<minutes>.
// The start time is kept in sessionStorage so the alert follows the creator to every page.
const START = 'creators.callStart';
const DISMISSED = 'creators.callDismissed';
const WINDOW_MIN = 30; // appears this long before the call, on any dashboard page
const read = (k: string) => { try { return sessionStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string) => { try { sessionStorage.setItem(k, v); } catch { /* ignore */ } };

export function CallNotification() {
  const [sp] = useSearchParams();
  const n = sp.get('notify');
  const callIn = sp.get('callIn');
  const seed = callIn !== null && !Number.isNaN(Number(callIn)) ? Number(callIn) : n === 'soon' ? 10 : n === 'live' ? 0 : null;
  useState(() => { // seed once per mount, so dismissing isn't undone by the still-present query
    if (seed !== null) { write(START, String(Date.now() + seed * 60000)); try { sessionStorage.removeItem(DISMISSED); } catch { /* ignore */ } }
  });
  const [now, setNow] = useState(() => Date.now());
  const [, bump] = useState(0);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 15000); return () => clearInterval(t); }, []);

  const start = Number(read(START));
  if (!start) return null;
  const mins = Math.ceil((start - now) / 60000);
  const live = mins <= 0;
  if (!live && mins > WINDOW_MIN) return null;
  const phase = live ? 'live' : 'soon';
  if (read(DISMISSED) === phase) return null;
  const hide = () => { write(DISMISSED, phase); bump((x) => x + 1); };
  return (
    <div className={styles.toast} role="alert">
      <button type="button" className={styles.close} aria-label="Close" onClick={hide}><X size={12} /></button>
      <span className={styles.avatar}>K</span>
      <div className={styles.body}>
        {live ? <p className={styles.liveTag}><i />LIVE NOW</p> : <p className={styles.tag}>{`STARTS IN ${mins} MIN`}</p>}
        <p className={styles.title}>{live ? 'Kabir is waiting — your call has started' : 'Your call with Kabir is coming up'}</p>
        <p className={styles.meta}>Kabir Singh · Video · 30 min</p>
      </div>
      <div className={styles.actions}>
        {live ? (
          <>
            <button type="button" className={styles.ghost} onClick={hide}>Dismiss</button>
            <button type="button" className={styles.red}><VideoCamera size={12} />Join now</button>
          </>
        ) : (
          <>
            <button type="button" className={styles.ghost} onClick={hide}>Remind me in 5 min</button>
            <button type="button" className={styles.dark}><VideoCamera size={12} />Open lobby</button>
          </>
        )}
      </div>
    </div>
  );
}
