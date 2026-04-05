import styles from './SummaryCard.module.css';

/**
 * @param {Object} props
 * @param {string} props.title
 * @param {string} props.value formatted string
 * @param {string} [props.sub]
 * @param {number} [props.delayIndex] for stagger animation
 */
export function SummaryCard({ title, value, sub, delayIndex = 0, icon }) {
  return (
    <article
      className={styles.card}
      style={{ animationDelay: `${delayIndex * 70}ms` }}
    >
      <div className={styles.top}>
        {icon ? <span className={styles.icon}>{icon}</span> : null}
        <span className={styles.title}>{title}</span>
      </div>
      <p className={styles.value}>{value}</p>
      {sub ? <p className={styles.sub}>{sub}</p> : null}
    </article>
  );
}
