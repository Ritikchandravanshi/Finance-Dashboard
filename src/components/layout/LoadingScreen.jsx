import styles from './LoadingScreen.module.css';

export function LoadingScreen() {
  return (
    <div className={styles.wrap} role="status" aria-live="polite" aria-busy="true">
      <div className={styles.card}>
        <div className={styles.shimmer} />
        <div className={styles.row}>
          <div className={`${styles.block} ${styles.s1}`} />
          <div className={`${styles.block} ${styles.s2}`} />
          <div className={`${styles.block} ${styles.s3}`} />
        </div>
      </div>
      <p className={styles.text}>Loading your dashboard…</p>
    </div>
  );
}
