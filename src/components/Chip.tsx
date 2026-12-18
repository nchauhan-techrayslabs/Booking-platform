import type { ReactNode } from 'react';
import styles from './Chip.module.css';

export function Chip({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'warning' }) {
  return <span className={[styles.chip, styles[tone]].join(' ')}>{children}</span>;
}
