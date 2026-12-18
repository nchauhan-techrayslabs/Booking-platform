import { useId } from 'react';
import { Warning } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import styles from './TextField.module.css';

export interface TextFieldProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  type?: string;
  prefix?: string;
  autoFocus?: boolean;
  onEnter?: () => void;
  trailing?: ReactNode;
}

export function TextField({ label, value, onChange, placeholder, error, type = 'text', prefix, autoFocus, onEnter, trailing }: TextFieldProps) {
  const id = useId();
  const errId = `${id}-err`;
  return (
    <div className={styles.field}>
      {label && <label htmlFor={id} className={styles.label}>{label}</label>}
      <div className={[styles.box, error ? styles.invalid : ''].join(' ')}>
        {prefix && <span className={styles.prefix}>{prefix}</span>}
        <input
          id={id}
          className={styles.input}
          type={type}
          value={value}
          placeholder={placeholder}
          autoFocus={autoFocus}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? errId : undefined}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && onEnter) onEnter(); }}
        />
        {trailing}
      </div>
      {error && (
        <p id={errId} className={styles.error}>
          <Warning size={14} aria-hidden />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
