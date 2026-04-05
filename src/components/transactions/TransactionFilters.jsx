import { CATEGORY_OPTIONS } from '../../data/seedTransactions.js';
import { Button } from '../ui/Button.jsx';
import { Input } from '../ui/Input.jsx';
import { Select } from '../ui/Select.jsx';
import styles from './TransactionFilters.module.css';

export function TransactionFilters({ filters, updateFilter, resetFilters, onExportCsv, onExportJson }) {
  return (
    <div className={styles.bar}>
      <div className={styles.row}>
        <Input
          label="Search"
          placeholder="Category, type, or date…"
          value={filters.query}
          onChange={(e) => updateFilter({ query: e.target.value })}
          className={styles.search}
        />
        <Select
          label="Category"
          value={filters.category}
          onChange={(e) => updateFilter({ category: e.target.value })}
        >
          <option value="">All categories</option>
          {CATEGORY_OPTIONS.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </Select>
        <Select
          label="Type"
          value={filters.type}
          onChange={(e) => updateFilter({ type: e.target.value })}
        >
          <option value="">All types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </Select>
      </div>
      <div className={styles.row2}>
        <Select
          label="Sort by"
          value={`${filters.sortField}-${filters.sortDir}`}
          onChange={(e) => {
            const [sortField, sortDir] = e.target.value.split('-');
            updateFilter({
              sortField: /** @type {'date'|'amount'} */ (sortField),
              sortDir: /** @type {'asc'|'desc'} */ (sortDir),
            });
          }}
        >
          <option value="date-desc">Date (newest)</option>
          <option value="date-asc">Date (oldest)</option>
          <option value="amount-desc">Amount (high → low)</option>
          <option value="amount-asc">Amount (low → high)</option>
        </Select>
        <div className={styles.actions}>
          <Button type="button" variant="ghost" onClick={resetFilters}>
            Reset filters
          </Button>
          <Button type="button" variant="secondary" onClick={onExportCsv}>
            Export CSV
          </Button>
          <Button type="button" variant="secondary" onClick={onExportJson}>
            Export JSON
          </Button>
        </div>
      </div>
    </div>
  );
}
