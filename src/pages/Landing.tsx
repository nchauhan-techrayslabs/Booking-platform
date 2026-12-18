import { Link } from 'react-router-dom';
import styles from './Landing.module.css';

export function Landing() {
  return (
    <div className={styles.page}>
      <div className={styles.nav}>
        <div className={styles.logo} />
        <div className={styles.links}>
          <span>Nav 1</span>
          <span>Nav 2</span>
          <span>Nav 3</span>
          <span>Nav 4</span>
        </div>
        <div className={styles.navRight}>
          <Link to="/auth" className={styles.signIn}>Sign In</Link>
          <Link to="/auth" className={styles.join}>Join as a Creator</Link>
        </div>
      </div>
      <div className={styles.hero}>
        <p className={styles.eyebrow}>PLACEHOLDER EYEBROW TEXT</p>
        <h1 className={styles.headline}>Lo-Fi Dummy Headline Goes Here</h1>
        <p className={styles.copy}>
          Placeholder supporting copy for the dummy landing page. This text stands in for real messaging until content is finalized.
        </p>
        <div className={styles.cta}>
          <Link to="/auth" className={styles.primary}>Get Started</Link>
          <span className={styles.secondary}>Learn More</span>
        </div>
        <div className={styles.image}>IMAGE PLACEHOLDER</div>
      </div>
    </div>
  );
}
