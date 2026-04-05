import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  aggregateExpensesByCategory,
  cumulativeBalanceByMonth,
} from '../../utils/transactions.js';
import { Card } from '../ui/Card.jsx';
import styles from './DashboardCharts.module.css';

const COLORS = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
  '#5b8fc7',
  '#d4a574',
];

/**
 * @param {Object} props
 * @param {import('../../utils/transactions.js').Transaction[]} props.transactions
 */
export function DashboardCharts({ transactions }) {
  const trend = cumulativeBalanceByMonth(transactions);
  const category = aggregateExpensesByCategory(transactions);

  return (
    <div className={styles.grid}>
      <Card className={`${styles.chartCard} ${styles.enter}`}>
        <h2 className={styles.h2}>Balance trend</h2>
        <p className={styles.desc}>Cumulative balance at month-end (local dates).</p>
        <div className={styles.chartWrap}>
          {trend.length === 0 ? (
            <p className={styles.empty}>No data yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={trend} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="balGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={{ stroke: 'var(--border)' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) =>
                    new Intl.NumberFormat(undefined, {
                      notation: 'compact',
                      maximumFractionDigits: 1,
                    }).format(v)
                  }
                />
                <Tooltip
                  contentStyle={{
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                    color: 'var(--text)',
                  }}
                  formatter={(value) => [
                    new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(
                      Number(value)
                    ),
                    'Balance',
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="balance"
                  stroke="var(--accent)"
                  strokeWidth={2}
                  fill="url(#balGrad)"
                  isAnimationActive
                  animationDuration={900}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </Card>

      <Card className={`${styles.chartCard} ${styles.enterDelay}`}>
        <h2 className={styles.h2}>Spending by category</h2>
        <p className={styles.desc}>Expense totals aggregated across all loaded transactions.</p>
        <div className={styles.chartWrap}>
          {category.length === 0 ? (
            <p className={styles.empty}>No expenses to show.</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={category}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={88}
                  paddingAngle={2}
                  isAnimationActive
                  animationDuration={800}
                >
                  {category.map((_, i) => (
                    <Cell key={category[i].name} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                    color: 'var(--text)',
                  }}
                  formatter={(value) =>
                    new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(
                      Number(value)
                    )
                  }
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
        <ul className={styles.legend}>
          {category.slice(0, 6).map((c, i) => (
            <li key={c.name} className={styles.legendItem}>
              <span
                className={styles.dot}
                style={{ background: COLORS[i % COLORS.length] }}
              />
              <span>{c.name}</span>
              <span className={styles.legendVal}>
                {new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(
                  c.value
                )}
              </span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
