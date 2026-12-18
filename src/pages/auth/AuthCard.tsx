import type { ReactNode } from 'react';
import { Landing } from '../Landing';
import styles from './AuthCard.module.css';

/** Landing page blurred and washed out, with a centered card on top. */
export function AuthShell({ children, width = 560 }: { children: ReactNode; width?: number }) {
  return (
    <div className={styles.shell}>
      <Landing />
      <div className={styles.wash} />
      <div className={styles.card} style={{ width }}>
        {children}
      </div>
    </div>
  );
}

export function BrandMark() {
  return <div className={styles.brand} aria-hidden />;
}

export function Heading({ title, subtitle }: { title: string; subtitle: ReactNode }) {
  return (
    <div className={styles.heading}>
      <p className={styles.title}>{title}</p>
      <p className={styles.subtitle}>{subtitle}</p>
    </div>
  );
}

export function SectionA({ children }: { children: ReactNode }) {
  return <div className={styles.sectionA}>{children}</div>;
}

export function Divider() {
  return <div className={styles.divider} />;
}

export function SectionB({ children }: { children: ReactNode }) {
  return <div className={styles.sectionB}>{children}</div>;
}
