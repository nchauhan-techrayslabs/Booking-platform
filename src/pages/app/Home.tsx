import { Sidebar } from '../../components/layout/Sidebar';
import { CallNotification } from '../../components/CallNotification';
import styles from './Home.module.css';

const Skel = () => <div className={styles.card}><i className={styles.l1} /><i className={styles.l2} /></div>;

export function Home() {
  return (
    <div className={styles.layout}>
      <Sidebar current="Home" />
      <main className={styles.main}>
        <h1 className={styles.h1}>Good afternoon, Aanya</h1>
        <p className={styles.sub}>Here’s what’s happening with your page today.</p>
        <div className={styles.stats}><Skel /><Skel /><Skel /><Skel /></div>
        <div className={styles.panels}><div className={styles.panel} /><div className={styles.panel} /></div>
      </main>
      <CallNotification />
    </div>
  );
}
