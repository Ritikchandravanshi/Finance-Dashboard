import { useEffect, useMemo, useState } from 'react';
import { useAppState } from '../../context/AppStateContext.jsx';
import {
  exportCsv,
  exportJson,
  filterAndSortTransactions,
} from '../../utils/transactions.js';
import { Button } from '../ui/Button.jsx';
import { ConfirmDialog } from '../ui/ConfirmDialog.jsx';
import { TransactionFilters } from './TransactionFilters.jsx';
import { TransactionModal } from './TransactionModal.jsx';
import { TransactionTable } from './TransactionTable.jsx';
import styles from './TransactionsSection.module.css';

function formatMoney(n) {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(n);
}

function downloadText(filename, text, mime) {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  a.click();
  URL.revokeObjectURL(url);
}

export function TransactionsSection() {
  const {
    transactions,
    role,
    filters,
    updateFilter,
    resetFilters,
    addTransaction,
    updateTransaction,
    removeTransaction,
  } = useAppState();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [pendingDeleteId, setPendingDeleteId] = useState(/** @type {string | null} */ (null));

  const rows = useMemo(
    () => filterAndSortTransactions(transactions, filters),
    [transactions, filters]
  );

  const isAdmin = role === 'admin';

  const pendingDeleteTx = useMemo(
    () => (pendingDeleteId ? transactions.find((t) => t.id === pendingDeleteId) ?? null : null),
    [pendingDeleteId, transactions]
  );

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (t) => {
    setEditing(t);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditing(null);
  };

  useEffect(() => {
    if (role !== 'admin') {
      setModalOpen(false);
      setEditing(null);
      setPendingDeleteId(null);
    }
  }, [role]);

  useEffect(() => {
    if (pendingDeleteId != null && !pendingDeleteTx) {
      setPendingDeleteId(null);
    }
  }, [pendingDeleteId, pendingDeleteTx]);

  return (
    <div className={styles.wrap}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.h1}>Transactions</h1>
          <p className={styles.lead}>
            Filter, sort, and search.{' '}
            <strong>{isAdmin ? 'Admin' : 'Viewer'}</strong>{' '}
            {isAdmin ? 'can add, edit, or delete rows.' : 'has read-only access.'}
          </p>
        </div>
        {isAdmin ? (
          <Button type="button" variant="primary" onClick={openCreate}>
            + Add transaction
          </Button>
        ) : null}
      </header>

      <TransactionFilters
        filters={filters}
        updateFilter={updateFilter}
        resetFilters={resetFilters}
        onExportCsv={() =>
          downloadText(
            'transactions.csv',
            '\uFEFF' + exportCsv(rows),
            'text/csv;charset=utf-8'
          )
        }
        onExportJson={() =>
          downloadText('transactions.json', exportJson(rows), 'application/json')
        }
      />

      <p className={styles.meta}>
        Showing <strong>{rows.length}</strong> of {transactions.length} transactions
      </p>

      <TransactionTable
        rows={rows}
        totalInWorkspace={transactions.length}
        isAdmin={isAdmin}
        onEdit={openEdit}
        onRequestDelete={(id) => setPendingDeleteId(id)}
      />

      <ConfirmDialog
        open={pendingDeleteId != null && pendingDeleteTx != null}
        title="Delete this transaction?"
        confirmLabel="Delete"
        cancelLabel="Cancel"
        confirmVariant="danger"
        onCancel={() => setPendingDeleteId(null)}
        onConfirm={() => {
          if (pendingDeleteId) removeTransaction(pendingDeleteId);
          setPendingDeleteId(null);
        }}
      >
        <p className={styles.confirmPara}>
          <strong>{pendingDeleteTx?.category}</strong> · {pendingDeleteTx?.type} ·{' '}
          {pendingDeleteTx ? formatMoney(pendingDeleteTx.amount) : ''} ·{' '}
          <span className={styles.confirmDate}>{pendingDeleteTx?.date}</span>
        </p>
        <p className={styles.confirmHint}>This cannot be undone. You can re-add the row manually if needed.</p>
      </ConfirmDialog>

      <TransactionModal
        open={modalOpen}
        editing={editing}
        onClose={closeModal}
        onCreate={addTransaction}
        onUpdate={updateTransaction}
      />
    </div>
  );
}
