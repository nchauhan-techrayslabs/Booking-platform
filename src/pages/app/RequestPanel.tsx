import { CalendarCheck, ClockClockwise, VideoCamera, Phone, Wallet, X } from '@phosphor-icons/react';
import styles from './RequestPanel.module.css';

export interface PanelRequest {
  name: string; handle: string; since: string; note: string; kind: 'Video' | 'Voice'; mins: number;
  price: string; respond: string; when: string; conflict?: string; message: string;
}

export function RequestPanel({ req, onClose, onAccept, onDecline }: { req: PanelRequest; onClose: () => void; onAccept: () => void; onDecline: () => void }) {
  const first = req.name.split(' ')[0];
  return (
    <div className={styles.overlay} onClick={onClose} role="presentation">
      <aside className={styles.panel} role="dialog" aria-label="Request details" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <button type="button" className={styles.close} aria-label="Close" onClick={onClose}><X size={14} /></button>
        <header className={styles.head}>
          <span className={styles.avatar}>{req.name[0]}</span>
          <div className={styles.who}>
            <h2 className={styles.name}>{req.name}</h2>
            <p className={styles.handle}>{`${req.handle} · Fan since ${req.since}`}</p>
            <p className={styles.chips}>
              <span className={styles.chip}>{req.note}</span>
              <span className={[styles.chip, styles.warn].join(' ')}><ClockClockwise size={9} />{req.respond}</span>
            </p>
          </div>
        </header>

        <div className={styles.rows}>
          <div className={styles.row}>
            <span className={styles.tile}>{req.kind === 'Video' ? <VideoCamera size={12} /> : <Phone size={12} />}</span>
            <div><p className={styles.label}>Call</p><p className={styles.value}>{`${req.kind} call · ${req.mins} min`}</p></div>
          </div>
          <div className={styles.row}>
            <span className={styles.tile}><CalendarCheck size={12} /></span>
            <div>
              <p className={styles.label}>When</p>
              <p className={styles.value}>{`${req.when} IST`}</p>
              {req.conflict && <p className={styles.sub}>{req.conflict.replace(' · ', ' — ')}</p>}
            </div>
          </div>
          <div className={styles.row}>
            <span className={styles.tile}><Wallet size={12} /></span>
            <div>
              <p className={styles.label}>Payment</p>
              <p className={styles.value}>{`${req.price} paid`}</p>
              <p className={styles.sub}>{`Held safely until you accept. Refunded to ${first} automatically if you decline.`}</p>
            </div>
          </div>
        </div>

        <section className={styles.msg}>
          <p className={styles.msgTitle}>{`Message from ${first}`}</p>
          <p className={styles.msgBody}>{`“${req.message}”`}</p>
        </section>

        <footer className={styles.foot}>
          <button type="button" className={styles.decline} onClick={onDecline}>Decline</button>
          <button type="button" className={styles.accept} onClick={onAccept}>Accept</button>
        </footer>
      </aside>
    </div>
  );
}
