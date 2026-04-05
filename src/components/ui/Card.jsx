import styles from './Card.module.css';

/**
 * @param {Object} props
 * @param {string} [props.className]
 * @param {boolean} [props.pad]
 * @param {import('react').ReactNode} props.children
 */
export function Card({ className = '', pad = true, children, ...rest }) {
  return (
    <div
      className={`${styles.card} ${pad ? styles.padded : ''} ${className}`.trim()}
      {...rest}
    >
      {children}
    </div>
  );
}
