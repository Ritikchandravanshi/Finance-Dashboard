import styles from './Badge.module.css';

/**
 * @param {Object} props
 * @param {'income'|'expense'|'neutral'} [props.tone]
 */
export function Badge({ tone = 'neutral', children, className = '' }) {
  return (
    <span className={`${styles.badge} ${styles[tone]} ${className}`.trim()}>
      {children}
    </span>
  );
}
