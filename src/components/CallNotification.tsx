import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { VideoCamera, X } from '@phosphor-icons/react';
import styles from './CallNotification.module.css';

export function CallNotification() {
  const [sp] = useSearchParams();
  const kind = sp.get('notify');
  const [hidden, setHidden] = useState(false);
  if ((kind !== 'soon' && kind !== 'live') || hidden) return null;
  const live = kind === 'live';
  const hide = () => setHidden(true);
  return (
    <div className={styles.toast} role="alert">
      <button type="button" className={styles.close} aria-label="Close" onClick={hide}><X size={12} /></button>
      <span className={styles.avatar}>K</span>
      <div className={styles.body}>
        {live ? <p className={styles.liveTag}><i />LIVE NOW</p> : <p className={styles.tag}>STARTS IN 10 MIN</p>}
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
