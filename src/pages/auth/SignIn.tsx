import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DeviceMobile, Envelope } from '@phosphor-icons/react';
import { Button } from '../../components/Button';
import { TextField } from '../../components/TextField';
import { checkAccount, sendOtp, validateEmail } from '../../mock/api';
import { useAuth } from '../../auth/AuthContext';
import { AuthShell, BrandMark, Divider, Heading, SectionA, SectionB } from './AuthCard';
import styles from './SignIn.module.css';

function GoogleMark() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden>
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.5l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 7l7.2 5.6c4.3-3.9 7.1-9.7 7.1-17.1z" />
      <path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-2.9-.8-4.7s.3-3.3.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z" />
      <path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.200-5.600c-2 1.400-4.600 2.200-8.700 2.200-6.300 0-11.600-4.100-13.500-9.800l-7.900 6.100C6.500 42.600 14.600 48 24 48z" />
    </svg>
  );
}

function AppleMark() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden>
      <path fill="#000" d="M16.4 12.700c0-2.400 2-3.500 2.100-3.600-1.100-1.700-2.900-1.900-3.500-1.900-1.500-.2-2.900.9-3.700.9-.8 0-1.900-.9-3.200-.8-1.600 0-3.100 1-4 2.400-1.700 3-.4 7.400 1.200 9.800.8 1.200 1.800 2.500 3 2.400 1.200 0 1.700-.8 3.100-.8 1.500 0 1.900.8 3.200.8 1.300 0 2.100-1.200 2.900-2.400.9-1.400 1.300-2.700 1.300-2.800 0 0-2.400-1-2.400-4zM14 5.500c.7-.8 1.100-1.900 1-3-1 0-2.100.7-2.800 1.500-.6.700-1.200 1.900-1 3 1.100.1 2.100-.6 2.800-1.500z" />
    </svg>
  );
}

export function SignIn() {
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const [mode, setMode] = useState<'email' | 'phone'>('email');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);

  const value = mode === 'email' ? email : phone;

  async function submit() {
    if (!value.trim() || busy) return;
    if (mode === 'email') {
      const bad = validateEmail(email);
      if (bad) return setError(bad);
      setBusy(true);
      const { exists } = await checkAccount(email);
      setBusy(false);
      navigate(exists ? '/auth/password' : '/auth/create', { state: { identifier: email.trim() } });
    } else {
      const full = `+91 ${phone.trim()}`;
      setBusy(true);
      await sendOtp(full);
      setBusy(false);
      navigate('/auth/otp', { state: { identifier: full } });
    }
  }

  function social() {
    signIn('aanya@example.com', false);
    navigate('/app/bookings');
  }

  return (
    <AuthShell>
      <SectionA>
        <BrandMark />
        <Heading title="Welcome to Creators.app" subtitle="Please sign in or sign up below." />
        <div className={styles.row}>
          <span className={styles.rowLabel}>{mode === 'email' ? 'Email' : 'Mobile number'}</span>
          <button
            type="button"
            className={styles.toggle}
            onClick={() => { setMode(mode === 'email' ? 'phone' : 'email'); setError(undefined); }}
          >
            {mode === 'email' ? <DeviceMobile size={16} /> : <Envelope size={16} />}
            <span>{mode === 'email' ? 'Use Mobile Number' : 'Use Email'}</span>
          </button>
        </div>
        {mode === 'email' ? (
          <TextField value={email} onChange={(v) => { setEmail(v); setError(undefined); }} placeholder="you@email.com" error={error} onEnter={submit} />
        ) : (
          <TextField value={phone} onChange={setPhone} placeholder="+91 00000 00000" onEnter={submit} />
        )}
        <Button variant="primary" disabled={!value.trim() || busy} onClick={submit}>
          {mode === 'email' ? 'Continue with Email' : 'Send Code'}
        </Button>
      </SectionA>
      <Divider />
      {mode === 'email' && (
        <SectionB>
          <Button variant="secondary" className={styles.social} onClick={social}><GoogleMark />Sign in with Google</Button>
          <Button variant="secondary" className={styles.social} onClick={social}><AppleMark />Sign in with Apple</Button>
        </SectionB>
      )}
    </AuthShell>
  );
}
