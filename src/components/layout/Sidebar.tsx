import { CallNotification } from '../CallNotification';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen, CalendarBlank, CaretDown, CaretRight, CaretUp, ChartBar, ChatCircle, Handshake, House, Lightning, Wallet, Notepad,
} from '@phosphor-icons/react';
import { useAuth } from '../../auth/AuthContext';
import styles from './Sidebar.module.css';

type Item = { label: string; icon: ReactNode; to?: string; badge?: number };

const OVERVIEW: Item[] = [
  { label: 'Home', icon: <House size={16} />, to: '/app/home' },
  { label: 'Bookings', icon: <CalendarBlank size={16} />, to: '/app/bookings' },
  { label: 'Messages', icon: <ChatCircle size={16} /> },
  { label: 'Analytics', icon: <ChartBar size={16} /> },
];
const MAIN: Item[] = [
  { label: 'Brands & Work', icon: <Handshake size={16} />, badge: 3 },
  { label: 'DM Automation', icon: <Lightning size={16} /> },
  { label: 'Scheduling Posts', icon: <Notepad size={16} /> },
];
const MORE: Item[] = [
  { label: 'Wallet & Earnings', icon: <Wallet size={16} /> },
  { label: 'Learn & Earn', icon: <BookOpen size={16} /> },
];

function Group({ title, items, current }: { title: string; items: Item[]; current: string }) {
  return (
    <div className={styles.group}>
      <p className={styles.groupTitle}>{title}</p>
      <ul className={styles.list}>
        {items.map((it) => {
          const active = it.label === current;
          const inner = (
            <>
              <span className={styles.icon}>{it.icon}</span>
              <span className={styles.label}>{it.label}</span>
              {it.badge !== undefined && <span className={styles.badge}>{it.badge}</span>}
            </>
          );
          return (
            <li key={it.label}>
              {it.to ? (
                <Link to={it.to} className={[styles.item, active ? styles.active : ''].join(' ')} aria-current={active ? 'page' : undefined}>{inner}</Link>
              ) : (
                <a href="#" className={styles.item} onClick={(e) => e.preventDefault()}>{inner}</a>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function Sidebar({ current = 'Bookings' }: { current?: string }) {
  const { user } = useAuth();
  const name = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'Karina Dang';
  const email = user?.firstName ? user.identifier : 'karinadang.design@gmail.com';
  const handle = user?.username ?? 'aanya';
  return (
    <aside className={styles.sidebar}>
      <div className={styles.top}>
        <div className={styles.brand}><span className={styles.logo} aria-hidden />Creators.app</div>
        <div className={styles.group}>
          <p className={styles.groupTitle}>YOUR WEBSITE</p>
          <button type="button" className={styles.site}>
            <span className={styles.avatar}>AK</span>
            <span className={styles.siteUrl}>{`creators.app/${handle}`}</span>
            <CaretRight size={12} />
          </button>
        </div>
        <nav aria-label="Main" className={styles.nav}>
          <Group title="OVERVIEW" items={OVERVIEW} current={current} />
          <Group title="MAIN" items={MAIN} current={current} />
          <Group title="MORE" items={MORE} current={current} />
        </nav>
      </div>
      <button type="button" className={styles.account}>
        <span className={[styles.avatar, styles.dark].join(' ')}>{name.split(' ').map((p) => p[0]).join('').slice(0, 2)}</span>
        <span className={styles.who}>
          <span className={styles.whoName}>{name}</span>
          <span className={styles.whoMail}>{email}</span>
        </span>
        <span className={styles.chev}><CaretUp size={10} /><CaretDown size={10} /></span>
      </button>
      <CallNotification />
    </aside>
  );
}
