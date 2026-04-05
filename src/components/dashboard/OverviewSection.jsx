import { lazy, Suspense } from 'react';
import { computeFinancialSummary } from '../../utils/transactions.js';
import { Card } from '../ui/Card.jsx';
import { SummaryCard } from './SummaryCard.jsx';
import styles from './OverviewSection.module.css';

const DashboardCharts = lazy(() =>
  import('./DashboardCharts.jsx').then((m) => ({ default: m.DashboardCharts }))
);

function formatMoney(n) {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(n);
}

function ChartsFallback() {
  return (
    <div
      className={styles.chartsFallback}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <p className={styles.chartsFallbackLabel}>Loading charts…</p>
      <div className={styles.chartsFallbackBars}>
        <span className={styles.chartsFallbackBar} />
        <span className={styles.chartsFallbackBar} />
      </div>
    </div>
  );
}

/**
 * @param {Object} props
 * @param {import('../../utils/transactions.js').Transaction[]} props.transactions
 */
export function OverviewSection({ transactions }) {
  const { balance, income, expenses } = computeFinancialSummary(transactions);
  const isEmpty = transactions.length === 0;

  return (
    <div className={styles.wrap}>
      <header className={styles.header}>
        <h1 className={styles.h1}>Overview</h1>
        <p className={styles.lead}>
          Financial summary uses <strong>all transactions</strong> in your workspace (not filter
          selections from the Transactions tab).
        </p>
      </header>

      {isEmpty ? (
        <Card className={styles.emptyBanner} pad>
          <p className={styles.emptyTitle}>No transactions yet</p>
          <p className={styles.emptyText}>
            Switch to <strong>Admin</strong> on the top bar, open <strong>Transactions</strong>, and
            add a row — or clear site data to reload the bundled sample data.
          </p>
        </Card>
      ) : null}

      <div className={styles.cards}>
        <SummaryCard
          title="Total balance"
          value={formatMoney(balance)}
          sub="Income minus expenses (all time)"
          delayIndex={0}
          icon="💰"
        />
        <SummaryCard
          title="Income"
          value={formatMoney(income)}
          sub="All credited amounts"
          delayIndex={1}
          icon="📈"
        />
        <SummaryCard
          title="Expenses"
          value={formatMoney(expenses)}
          sub="All debited amounts"
          delayIndex={2}
          icon="📉"
        />
      </div>

      <Suspense fallback={<ChartsFallback />}>
        <DashboardCharts transactions={transactions} />
      </Suspense>
    </div>
  );
}
