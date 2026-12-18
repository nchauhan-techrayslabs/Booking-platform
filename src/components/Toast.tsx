import styles from './Toast.module.css';

export function Toast({ message, visible }: { message: string; visible: boolean }) {
  if (!visible) return null;
  return <div className={styles.toast} role="status">{message}</div>;
}
