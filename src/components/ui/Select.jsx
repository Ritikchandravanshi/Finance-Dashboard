import { useId } from 'react';
import styles from './Select.module.css';

/**
 * @param {Object} props
 * @param {string} [props.id]
 * @param {string} [props.label]
 * @param {string} [props.name]
 * @param {import('react').ReactNode} props.children
 */
export function Select({ id, label, className = '', name, children, ...rest }) {
  const autoId = useId();
  const sid = id || name || autoId;
  return (
    <div className={`${styles.wrap} ${className}`.trim()}>
      {label ? (
        <label className={styles.label} htmlFor={sid}>
          {label}
        </label>
      ) : null}
      <select id={sid} name={name} className={styles.select} {...rest}>
        {children}
      </select>
    </div>
  );
}
