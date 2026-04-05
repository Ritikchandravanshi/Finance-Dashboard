import { useEffect, useState } from 'react';
import { CATEGORY_OPTIONS } from '../../data/seedTransactions.js';
import { Button } from '../ui/Button.jsx';
import { Input } from '../ui/Input.jsx';
import { Select } from '../ui/Select.jsx';
import styles from './TransactionModal.module.css';

const emptyForm = {
  date: '',
  amount: '',
  category: 'Groceries',
  type: /** @type {'income'|'expense'} */ ('expense'),
};

/**
 * @param {Object} props
 * @param {boolean} props.open
 * @param {import('../../utils/transactions.js').Transaction | null} props.editing
 * @param {function(): void} props.onClose
 * @param {function(Omit<import('../../utils/transactions.js').Transaction, 'id'>): void} props.onCreate
 * @param {function(import('../../utils/transactions.js').Transaction): void} props.onUpdate
 */
export function TransactionModal({ open, editing, onClose, onCreate, onUpdate }) {
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setForm({
        date: editing.date,
        amount: String(editing.amount),
        category: editing.category,
        type: editing.type,
      });
    } else {
      setForm({
        ...emptyForm,
        date: new Date().toISOString().slice(0, 10),
      });
    }
  }, [open, editing]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const submit = (e) => {
    e.preventDefault();
    const amount = Number(form.amount);
    if (!form.date || !Number.isFinite(amount) || amount <= 0) return;
    const payload = {
      date: form.date,
      amount,
      category: form.category,
      type: form.type,
    };
    if (editing) {
      onUpdate({ ...editing, ...payload });
    } else {
      onCreate(payload);
    }
    onClose();
  };

  return (
    <div className={styles.backdrop} role="presentation" onClick={onClose}>
      <div
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tx-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="tx-modal-title" className={styles.title}>
          {editing ? 'Edit transaction' : 'Add transaction'}
        </h2>
        <form onSubmit={submit} className={styles.form}>
          <Input
            label="Date"
            type="date"
            required
            value={form.date}
            onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
          />
          <Input
            label="Amount"
            type="number"
            min="0"
            step="0.01"
            required
            value={form.amount}
            onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
          />
          <Select
            label="Category"
            value={form.category}
            onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
          >
            {CATEGORY_OPTIONS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
          <Select
            label="Type"
            value={form.type}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                type: /** @type {'income'|'expense'} */ (e.target.value),
              }))
            }
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </Select>
          <div className={styles.footer}>
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {editing ? 'Save changes' : 'Add'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
