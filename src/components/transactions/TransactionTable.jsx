import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import styles from './TransactionTable.module.css';

function formatMoney(n) {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(n);
}

function formatDate(iso) {
  const d = new Date(iso + 'T12:00:00');
  return d.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * @param {Object} props
 * @param {import('../../utils/transactions.js').Transaction[]} props.rows
 * @param {number} props.totalInWorkspace
 * @param {boolean} props.isAdmin
 * @param {function(import('../../utils/transactions.js').Transaction): void} props.onEdit
 * @param {function(string): void} props.onRequestDelete
 */
export function TransactionTable({ rows, totalInWorkspace, isAdmin, onEdit, onRequestDelete }) {
  if (rows.length === 0) {
    const noneAtAll = totalInWorkspace === 0;
    return (
      <div className={styles.empty}>
        <p className={styles.emptyTitle}>
          {noneAtAll ? 'No transactions yet' : 'No transactions match your filters'}
        </p>
        <p className={styles.emptySub}>
          {noneAtAll
            ? isAdmin
              ? 'Add your first transaction to populate this list.'
              : 'Ask an admin to add data, or switch role if you have access.'
            : 'Try clearing search or filters, or add a new transaction as Admin.'}
        </p>
      </div>
    );
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.desktop}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">Amount</th>
              <th scope="col">Category</th>
              <th scope="col">Type</th>
              {isAdmin ? <th scope="col">Actions</th> : null}
            </tr>
          </thead>
          <tbody>
            {rows.map((t) => (
              <tr key={t.id} className={styles.tr}>
                <td>{formatDate(t.date)}</td>
                <td className={styles.mono}>{formatMoney(t.amount)}</td>
                <td>{t.category}</td>
                <td>
                  <Badge tone={t.type === 'income' ? 'income' : 'expense'}>{t.type}</Badge>
                </td>
                {isAdmin ? (
                  <td>
                    <div className={styles.rowActions}>
                      <Button type="button" variant="ghost" onClick={() => onEdit(t)}>
                        Edit
                      </Button>
                      <Button type="button" variant="ghost" onClick={() => onRequestDelete(t.id)}>
                        Delete
                      </Button>
                    </div>
                  </td>
                ) : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className={styles.mobile}>
        {rows.map((t) => (
          <li key={t.id} className={styles.card}>
            <div className={styles.cardTop}>
              <span className={styles.cardDate}>{formatDate(t.date)}</span>
              <Badge tone={t.type === 'income' ? 'income' : 'expense'}>{t.type}</Badge>
            </div>
            <p className={styles.cardAmt}>{formatMoney(t.amount)}</p>
            <p className={styles.cardCat}>{t.category}</p>
            {isAdmin ? (
              <div className={styles.cardActions}>
                <Button type="button" variant="secondary" onClick={() => onEdit(t)}>
                  Edit
                </Button>
                <Button type="button" variant="danger" onClick={() => onRequestDelete(t.id)}>
                  Delete
                </Button>
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
