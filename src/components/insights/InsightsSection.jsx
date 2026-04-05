import { computeInsights } from '../../utils/transactions.js';
import { Card } from '../ui/Card.jsx';
import styles from './InsightsSection.module.css';

function formatMoney(n) {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(n);
}

/**
 * @param {Object} props
 * @param {import('../../utils/transactions.js').Transaction[]} props.transactions
 */
function deltaClass(delta, /** @type {'expense'|'income'} */ kind) {
  if (delta === 0) return styles.deltaNeutral;
  if (kind === 'expense') return delta > 0 ? styles.neg : styles.pos;
  return delta < 0 ? styles.neg : styles.pos;
}

export function InsightsSection({ transactions }) {
  const insights = computeInsights(transactions);
  const isEmpty = transactions.length === 0;

  return (
    <div className={styles.wrap}>
      <header className={styles.header}>
        <h1 className={styles.h1}>Insights</h1>
        <p className={styles.lead}>
          Derived from <strong>all transactions</strong> (local calendar months). See README for{' '}
          calculation rules.
        </p>
      </header>

      {isEmpty ? (
        <Card className={styles.emptyBanner} pad>
          <p className={styles.emptyTitle}>Nothing to analyze yet</p>
          <p className={styles.emptyText}>
            Add transactions (or restore sample data) to see category leaders and monthly trends.
          </p>
        </Card>
      ) : null}

      <div className={styles.grid}>
        <Card className={styles.insight} style={{ animationDelay: '0ms' }}>
          <h2 className={styles.h2}>Highest spending category</h2>
          {insights.topCategory ? (
            <>
              <p className={styles.big}>{insights.topCategory.name}</p>
              <p className={styles.sub}>
                Total expenses: {formatMoney(insights.topCategory.total)}
              </p>
            </>
          ) : (
            <p className={styles.muted}>No expense data available.</p>
          )}
        </Card>

        <Card className={styles.insight} style={{ animationDelay: '80ms' }}>
          <h2 className={styles.h2}>Month-over-month</h2>
          {insights.monthOverMonth ? (
            <>
              <p className={styles.sub}>
                Comparing <strong>{insights.monthOverMonth.latestLabel}</strong> to{' '}
                <strong>{insights.monthOverMonth.prevLabel}</strong>:
              </p>
              <ul className={styles.list}>
                <li>
                  Expense change:{' '}
                  <span className={deltaClass(insights.monthOverMonth.expenseDelta, 'expense')}>
                    {insights.monthOverMonth.expenseDelta > 0 ? '+' : ''}
                    {formatMoney(insights.monthOverMonth.expenseDelta)}
                  </span>
                </li>
                <li>
                  Income change:{' '}
                  <span className={deltaClass(insights.monthOverMonth.incomeDelta, 'income')}>
                    {insights.monthOverMonth.incomeDelta > 0 ? '+' : ''}
                    {formatMoney(insights.monthOverMonth.incomeDelta)}
                  </span>
                </li>
              </ul>
            </>
          ) : (
            <p className={styles.muted}>Need at least two months of data.</p>
          )}
        </Card>

        <Card className={styles.insight} style={{ animationDelay: '160ms' }}>
          <h2 className={styles.h2}>Extra signal</h2>
          {insights.largestExpenseThisMonth ? (
            <>
              <p className={styles.sub}>Largest single expense in latest month:</p>
              <p className={styles.big}>{formatMoney(insights.largestExpenseThisMonth.amount)}</p>
              <p className={styles.sub}>
                {insights.largestExpenseThisMonth.category} ·{' '}
                {insights.largestExpenseThisMonth.date}
              </p>
            </>
          ) : (
            <p className={styles.muted}>No expenses in the latest month.</p>
          )}
          {insights.savingsRate != null ? (
            <p className={styles.footerNote}>
              All-time savings rate:{' '}
              <strong>{insights.savingsRate}%</strong> of income retained after expenses.
            </p>
          ) : null}
        </Card>
      </div>
    </div>
  );
}
