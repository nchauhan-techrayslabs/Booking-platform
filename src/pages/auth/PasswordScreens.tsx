import { useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeSlash } from '@phosphor-icons/react';
import { Button } from '../../components/Button';
import { TextField } from '../../components/TextField';
import { useAuth } from '../../auth/AuthContext';
import { createAccount, login, sendResetLink, validatePassword } from '../../mock/api';
import { AuthShell } from './AuthCard';
import styles from './AuthCard.module.css';

function useIdentifier(): string {
  const loc = useLocation();
  return (loc.state as { identifier?: string } | null)?.identifier ?? '';
}

function Card({ identifier, title, subtitle, children, onBack }: { identifier: string; title: string; subtitle: string; children: ReactNode; onBack?: () => void }) {
  const navigate = useNavigate();
  return (
    <AuthShell>
      <div className={styles.body}>
        <button type="button" className={styles.back} aria-label="Back" onClick={onBack ?? (() => navigate('/auth'))}>
          <ArrowLeft size={16} />
        </button>
        <div className={styles.chip}>
          <span>{identifier}</span>
          <button type="button" className={styles.edit} onClick={() => navigate('/auth')}>Edit</button>
        </div>
        <div className={styles.hgroup}>
          <p className={styles.hgroupTitle}>{title}</p>
          <p className={styles.hgroupSub}>{subtitle}</p>
        </div>
        {children}
      </div>
    </AuthShell>
  );
}

function PasswordInput({ value, onChange, placeholder, error, onEnter }: { value: string; onChange: (v: string) => void; placeholder: string; error?: string; onEnter: () => void }) {
  const [show, setShow] = useState(false);
  return (
    <TextField
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      type={show ? 'text' : 'password'}
      error={error}
      onEnter={onEnter}
      trailing={
        <button type="button" className={styles.eye} aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}>
          {show ? <EyeSlash size={20} /> : <Eye size={20} />}
        </button>
      }
    />
  );
}

export function ExistingPassword() {
  const identifier = useIdentifier();
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const [pw, setPw] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!pw || busy) return;
    setBusy(true);
    try {
      await login(identifier, pw);
      signIn(identifier, false);
      navigate('/app/bookings');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card identifier={identifier} title="Enter your password" subtitle="Welcome back! Enter your password to continue.">
      <div className={styles.fieldGroup}>
        <PasswordInput value={pw} onChange={(v) => { setPw(v); setError(undefined); }} placeholder="Enter your password" error={error} onEnter={submit} />
        <button type="button" className={styles.forgot} onClick={() => navigate('/auth/reset', { state: { identifier } })}>Forgot password?</button>
      </div>
      <Button variant="primary" disabled={!pw || busy} onClick={submit}>Log In</Button>
    </Card>
  );
}

export function CreatePassword() {
  const identifier = useIdentifier();
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const [pw, setPw] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!pw || busy) return;
    const bad = validatePassword(pw);
    if (bad) return setError(bad);
    setBusy(true);
    try {
      await createAccount(identifier, pw);
      signIn(identifier, true);
      navigate('/onboarding/profile');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card identifier={identifier} title="Create a password" subtitle="You're creating a new Creators.app account.">
      <div className={styles.fieldGroup}>
        <PasswordInput value={pw} onChange={(v) => { setPw(v); setError(undefined); }} placeholder="Create a password" error={error} onEnter={submit} />
        {!error && <p className={styles.helper}>Use 8+ characters with a mix of letters, numbers &amp; symbols.</p>}
      </div>
      <Button variant="primary" disabled={!pw || busy} onClick={submit}>Create Account</Button>
    </Card>
  );
}

export function ResetRequest() {
  const identifier = useIdentifier();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  async function send() {
    setBusy(true);
    await sendResetLink(identifier);
    setBusy(false);
    navigate('/auth/inbox', { state: { identifier } });
  }
  return (
    <Card identifier={identifier} title="Reset your password" subtitle="We'll send a reset link to the email above." onBack={() => navigate('/auth/password', { state: { identifier } })}>
      <Button variant="primary" disabled={busy} onClick={send}>Send Reset Link</Button>
    </Card>
  );
}

export function CheckInbox() {
  const identifier = useIdentifier();
  const navigate = useNavigate();
  const [resent, setResent] = useState(false);
  return (
    <Card identifier={identifier} title="Check your inbox" subtitle={`We've sent a password reset link to ${identifier}.`} onBack={() => navigate('/auth/reset', { state: { identifier } })}>
      <Button variant="primary" onClick={() => navigate('/auth/password', { state: { identifier } })}>Back to Log In</Button>
      <button
        type="button"
        className={styles.link}
        onClick={async () => { await sendResetLink(identifier); setResent(true); }}
      >
        {resent ? 'Link sent again' : "Didn't get it? Resend link"}
      </button>
    </Card>
  );
}
