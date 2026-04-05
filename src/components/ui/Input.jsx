import styles from './Input.module.css';

/**
 * @param {Object} props
 * @param {string} [props.id]
 * @param {string} [props.label]
 * @param {string} [props.className]
 */
export function Input({ id, label, className = '', ...rest }) {
  const inputId = id || rest.name || undefined;
  return (
    <div className={`${styles.wrap} ${className}`.trim()}>
      {label ? (
        <label className={styles.label} htmlFor={inputId}>
          {label}
        </label>
      ) : null}
      <input id={inputId} className={styles.input} {...rest} />
    </div>
  );
}
