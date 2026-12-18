import { useEffect, useRef, useState, type ClipboardEvent, type KeyboardEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Warning } from '@phosphor-icons/react';
import { Button } from '../../components/Button';
import { useAuth } from '../../auth/AuthContext';
import { checkAccount, sendOtp, verifyOtp } from '../../mock/api';
import { AuthShell } from './AuthCard';
import styles from './Otp.module.css';

const LEN = 6;
const RESEND_SECONDS = 30;

const mmss = (s: number) => `00:${String(s).padStart(2, '0')}`;

export function Otp() {
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const identifier = (useLocation().state as { identifier?: string } | null)?.identifier ?? '';
  const [digits, setDigits] = useState<string[]>(Array(LEN).fill(''));
  const [error, setError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  const [left, setLeft] = useState(RESEND_SECONDS);
  const refs = useRef<Array<HTMLInputElement | null>>([]);

  const ticking = left > 0;
  useEffect(() => {
    if (!ticking) return;
    const t = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [ticking]);

  const code = digits.join('');
  const complete = code.length === LEN;

  function setAt(i: number, ch: string) {
    setError(undefined);
    setDigits((d) => d.map((v, idx) => (idx === i ? ch : v)));
  }
  function onChange(i: number, raw: string) {
    const ch = raw.replace(/\D/g, '').slice(-1);
    setAt(i, ch);
    if (ch && i < LEN - 1) refs.current[i + 1]?.focus();
  }
  function onKeyDown(i: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Backspace' && !digits[i] && i > 0) refs.current[i - 1]?.focus();
    if (e.key === 'ArrowLeft' && i > 0) refs.current[i - 1]?.focus();
    if (e.key === 'ArrowRight' && i < LEN - 1) refs.current[i + 1]?.focus();
    if (e.key === 'Enter' && complete) void verify();
  }
  function onPaste(e: ClipboardEvent<HTMLInputElement>) {
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, LEN);
    if (!text) return;
    e.preventDefault();
    setError(undefined);
    setDigits(Array.from({ length: LEN }, (_, i) => text[i] ?? ''));
    refs.current[Math.min(text.length, LEN - 1)]?.focus();
  }

  async function verify() {
    if (!complete || busy) return;
    setBusy(true);
    try {
      await verifyOtp(identifier, code);
      const { exists } = await checkAccount(identifier);
      signIn(identifier, !exists);
      navigate(exists ? '/app/bookings' : '/onboarding/profile');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    await sendOtp(identifier);
    setDigits(Array(LEN).fill(''));
    setError(undefined);
    setLeft(RESEND_SECONDS);
    refs.current[0]?.focus();
  }

  return (
    <AuthShell>
      <div className={styles.body}>
        <button type="button" className={styles.back} aria-label="Back" onClick={() => navigate('/auth')}>
          <ArrowLeft size={16} />
        </button>
        <div className={styles.hgroup}>
          <p className={styles.title}>Enter verification code</p>
          <p className={styles.sub}>{`We sent a 6-digit code to ${identifier}.`}</p>
        </div>
        <div className={styles.boxes}>
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => { refs.current[i] = el; }}
              className={[styles.box, error ? styles.invalid : ''].join(' ')}
              type="text"
              inputMode="numeric"
              autoComplete={i === 0 ? 'one-time-code' : 'off'}
              aria-label={`Digit ${i + 1}`}
              aria-invalid={error ? 'true' : 'false'}
              autoFocus={i === 0}
              value={d}
              onChange={(e) => onChange(i, e.target.value)}
              onKeyDown={(e) => onKeyDown(i, e)}
              onPaste={onPaste}
              onFocus={(e) => e.target.select()}
            />
          ))}
        </div>
        {error && (
          <p className={styles.error}>
            <Warning size={14} aria-hidden />
            <span>{error}</span>
          </p>
        )}
        <p className={styles.resend}>
          Didn't get a code?{' '}
          {left > 0 ? (
            <span className={styles.timer}>{`Resend in ${mmss(left)}`}</span>
          ) : (
            <button type="button" className={styles.resendBtn} onClick={resend}>Resend code</button>
          )}
        </p>
        <Button disabled={!complete || busy} onClick={verify} style={{ width: '100%' }}>Verify</Button>
      </div>
    </AuthShell>
  );
}
