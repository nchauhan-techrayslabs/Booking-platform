import { useState } from 'react';
import { Wallet, X } from '@phosphor-icons/react';
import { Modal } from '../../components/Modal';
import styles from './DeclineModal.module.css';

const REASONS = ['I’m not available then', 'Not something I offer', 'Fully booked this week', 'Other'] as const;
const MAX = 300;

export interface DeclineTarget { firstName: string; summary: string; price: string }

export function DeclineModal({ target, onCancel, onConfirm }: { target: DeclineTarget | null; onCancel: () => void; onConfirm: () => void }) {
  const [reason, setReason] = useState<string>(REASONS[0]);
  const [message, setMessage] = useState('');
  const [sendLink, setSendLink] = useState(true);
  if (!target) return <Modal open={false} onClose={onCancel}>{null}</Modal>;
  return (
    <Modal open onClose={onCancel}>
      <div className={styles.modal}>
        <div className={styles.head}>
          <div>
            <h2 className={styles.title}>{`Decline ${target.firstName}’s request?`}</h2>
            <p className={styles.sub}>{target.summary}</p>
          </div>
          <button type="button" className={styles.close} aria-label="Close" onClick={onCancel}><X size={14} /></button>
        </div>

        <div className={styles.group}>
          <p className={styles.label}>Reason</p>
          <div className={styles.chips}>
            {REASONS.map((r) => (
              <button key={r} type="button" aria-pressed={reason === r} className={[styles.chip, reason === r ? styles.chipOn : ''].join(' ')} onClick={() => setReason(r)}>{r}</button>
            ))}
          </div>
        </div>

        <div className={styles.group}>
          <p className={styles.label}>{`Message for ${target.firstName}`} <span className={styles.opt}>(optional)</span></p>
          <p className={styles.hint}>{`${target.firstName} will see this. A short note on why helps.`}</p>
          <div className={styles.box}>
            <textarea
              className={styles.text}
              aria-label={`Message for ${target.firstName}`}
              maxLength={MAX}
              value={message}
              placeholder={`e.g. “So sorry ${target.firstName}, I’m travelling that day — would love to chat another time!”`}
              onChange={(e) => setMessage(e.target.value)}
            />
            <span className={styles.count}>{`${message.length} / ${MAX}`}</span>
          </div>
        </div>

        <label className={styles.check}>
          <input type="checkbox" checked={sendLink} onChange={(e) => setSendLink(e.target.checked)} />
          <span>
            <b>{`Send my booking link so ${target.firstName} can pick another time`}</b>
            <small>They’ll see your open times for the next 30 days.</small>
          </span>
        </label>

        <p className={styles.note}><Wallet size={12} aria-hidden />{`${target.firstName} gets her ${target.price} back automatically. The slot opens up for others.`}</p>

        <div className={styles.actions}>
          <button type="button" className={styles.cancel} onClick={onCancel}>Cancel</button>
          <button type="button" className={styles.confirm} onClick={onConfirm}>Decline request</button>
        </div>
      </div>
    </Modal>
  );
}
