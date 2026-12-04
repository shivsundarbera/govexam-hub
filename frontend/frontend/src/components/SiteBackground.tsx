import styles from './SiteBackground.module.css';

/** Animated cityscape + flashlight — Uiverse.io by Cobp */
export function SiteBackground() {
  return (
    <div className={styles.container} aria-hidden>
      <div className={`${styles.cityscape} ${styles.cityBase}`} />
    </div>
  );
}
