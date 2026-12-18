import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Image as ImageIcon, Plus, User, Warning } from '@phosphor-icons/react';
import { Button } from '../../components/Button';
import { Modal } from '../../components/Modal';
import { TextField } from '../../components/TextField';
import { useAuth } from '../../auth/AuthContext';
import { isUsernameTaken, MSG, suggestUsernames } from '../../mock/api';
import { AuthShell } from '../auth/AuthCard';
import styles from './Profile.module.css';

const MAX_BYTES = 5 * 1024 * 1024;
const FILE_ERROR = 'This file is too large. Please use a PNG or JPG under 5MB.';
const PHOTO_REQUIRED = 'A profile photo is required';

type Crop = { file: File; url: string; failed: boolean };

export function Profile() {
  const navigate = useNavigate();
  const { updateProfile } = useAuth();
  const [first, setFirst] = useState('');
  const [last, setLast] = useState('');
  const [username, setUsername] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | undefined>();
  const [usernameError, setUsernameError] = useState<string | undefined>();
  const [crop, setCrop] = useState<Crop | null>(null);
  const [zoom, setZoom] = useState(1);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const attempts = useRef(0);
  const cropUrl = useRef<string | null>(null);

  useEffect(() => () => { if (cropUrl.current) URL.revokeObjectURL(cropUrl.current); }, []);

  function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!/^image\/(png|jpeg)$/.test(file.type) || file.size > MAX_BYTES) {
      setPhotoError(FILE_ERROR);
      return;
    }
    setPhotoError(undefined);
    attempts.current = 0;
    setZoom(1);
    const url = URL.createObjectURL(file);
    cropUrl.current = url;
    setCrop({ file, url, failed: false });
  }

  function closeCrop() {
    setCrop(null);
  }

  function savePhoto() {
    if (!crop) return;
    const shouldFail = crop.file.name.startsWith('fail') && attempts.current === 0;
    attempts.current += 1;
    if (shouldFail) {
      setCrop({ ...crop, failed: true });
      return;
    }
    setPhoto(crop.url);
    setPhotoError(undefined);
    setCrop(null);
  }

  const complete = first.trim() && last.trim() && username.trim();
  const hasPhoto = photo !== null;
  const disabled = !complete || !!photoError;

  async function submit() {
    if (disabled || busy) return;
    if (!hasPhoto) {
      setPhotoError(PHOTO_REQUIRED);
      return;
    }
    setBusy(true);
    try {
      if (await isUsernameTaken(username)) {
        setUsernameError(MSG.usernameTaken);
        return;
      }
      updateProfile({ firstName: first.trim(), lastName: last.trim(), username: username.trim(), photo: photo ?? undefined });
      navigate('/onboarding/website');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell width={440}>
      <div className={styles.body}>
        <div className={styles.head}>
          <h1 className={styles.title}>Complete your profile</h1>
          <p className={styles.sub}>This is how fans will see you.</p>
        </div>

        <div className={styles.photoBlock}>
          <button
            type="button"
            className={[styles.avatar, hasPhoto ? styles.avatarPhoto : '', photoError ? styles.avatarError : ''].join(' ')}
            aria-label="Choose profile photo"
            onClick={() => input.current?.click()}
          >
            {hasPhoto ? <img src={photo} alt="Profile" /> : <User size={32} weight="regular" />}
            {!hasPhoto && <span className={styles.plus}><Plus size={10} weight="bold" /></span>}
          </button>
          <input ref={input} className={styles.file} type="file" accept="image/png,image/jpeg" aria-label="Upload photo" onChange={onFile} />
          {hasPhoto && (
            <button type="button" className={styles.replace} onClick={() => input.current?.click()}>Replace Photo</button>
          )}
          {photoError && (
            <p className={styles.photoErr}>
              <Warning size={14} aria-hidden />
              <span>{photoError}</span>
            </p>
          )}
        </div>

        <div className={styles.names}>
          <TextField label="First Name" value={first} onChange={setFirst} placeholder="First name" />
          <TextField label="Last Name" value={last} onChange={setLast} placeholder="Last name" />
        </div>

        <div className={styles.userBlock}>
          <TextField
            label="Username"
            value={username}
            onChange={(v) => { setUsername(v); setUsernameError(undefined); }}
            placeholder="Choose a username"
            error={usernameError}
          />
          {usernameError && (
            <div className={styles.try}>
              <span>Try:</span>
              {suggestUsernames(username).map((s) => (
                <button key={s} type="button" className={styles.suggest} onClick={() => { setUsername(s); setUsernameError(undefined); }}>{s}</button>
              ))}
            </div>
          )}
        </div>

        <p className={styles.url}>{`creators.app/${username.trim() || 'username'}`}</p>

        <Button
          className={[styles.cta, hasPhoto && !disabled ? styles.ctaPurple : '', disabled ? styles.ctaDisabled : ''].join(' ')}
          disabled={disabled}
          onClick={submit}
        >
          Continue
        </Button>
      </div>

      <Modal open={!!crop} onClose={closeCrop}>
        {crop && !crop.failed && (
          <div className={styles.modal}>
            <h2 className={styles.mTitle}>Crop your photo</h2>
            <p className={styles.mSub}>For best results, use a PNG or JPG image at least 300 × 300px.</p>
            <div className={styles.stage}>
              <img src={crop.url} alt="" className={styles.stageImg} style={{ transform: `scale(${zoom})` }} />
              <div className={styles.ring} aria-hidden />
            </div>
            <div className={styles.zoomRow}>
              <ImageIcon size={18} aria-hidden />
              <input className={styles.zoom} type="range" min={1} max={3} step={0.05} value={zoom} aria-label="Zoom" onChange={(e) => setZoom(Number(e.target.value))} />
              <ImageIcon size={18} weight="fill" aria-hidden />
            </div>
            <div className={styles.actions}>
              <button type="button" className={styles.cancel} onClick={closeCrop}>Cancel</button>
              <Button onClick={savePhoto} className={styles.mBtn}>Save Photo</Button>
            </div>
          </div>
        )}
        {crop && crop.failed && (
          <div className={styles.modal}>
            <h2 className={styles.mTitle}>Upload failed</h2>
            <p className={styles.mSub}>Check your connection and try again.</p>
            <div className={styles.failArea}>
              <span className={styles.failIcon}><Warning size={24} aria-hidden /></span>
              <span className={styles.failLabel} data-label="Upload failed" />
            </div>
            <div className={styles.actions}>
              <button type="button" className={styles.cancel} onClick={closeCrop}>Cancel</button>
              <Button onClick={savePhoto} className={styles.mBtn}>Try Again</Button>
            </div>
          </div>
        )}
      </Modal>
    </AuthShell>
  );
}
