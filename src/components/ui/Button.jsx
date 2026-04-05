import { forwardRef } from 'react';
import styles from './Button.module.css';

/**
 * @param {Object} props
 * @param {'button'|'submit'} [props.type]
 * @param {'primary'|'secondary'|'ghost'|'danger'} [props.variant]
 * @param {boolean} [props.disabled]
 * @param {import('react').ReactNode} [props.children]
 * @param {import('react').ButtonHTMLAttributes<HTMLButtonElement>} props
 */
export const Button = forwardRef(function Button(
  { type = 'button', variant = 'primary', disabled, className = '', children, ...rest },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      className={`${styles.btn} ${styles[variant]} ${className}`.trim()}
      {...rest}
    >
      {children}
    </button>
  );
});

Button.displayName = 'Button';
