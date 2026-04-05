/**
 * @typedef {Object} Transaction
 * @property {string} id
 * @property {string} date 
 * @property {number} amount
 * @property {string} category
 * @property {'income'|'expense'} type
 */

/**
 * Normalize and validate rows from storage or API.
 * @param {unknown[]} arr
 * @returns {Transaction[]}
 */
export function sanitizeTransactions(arr) {
  if (!Array.isArray(arr)) return [];
  const out = [];
  for (const t of arr) {
    if (!t || typeof t !== 'object') continue;
    const raw = /** @type {Record<string, unknown>} */ (t);
    const type =
      raw.type === 'income' || raw.type === 'expense' ? raw.type : null;
    const amount = Number(raw.amount);
    if (!type || !Number.isFinite(amount) || amount <= 0) continue;
    const date = String(raw.date ?? '').slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
    const id = raw.id != null ? String(raw.id) : `tx-${Date.now()}-${out.length}`;
    const category = String(raw.category || 'Other');
    out.push({ id, date, amount, category, type });
  }
  return out;
}

/** @param {string} iso YYYY-MM-DD */
export function parseLocalNoon(iso) {
  return new Date(`${iso}T12:00:00`).getTime();
}

/** @param {Transaction[]} transactions */
export function computeFinancialSummary(transactions) {
  let income = 0;
  let expenses = 0;
  for (const t of transactions) {
    if (t.type === 'income') income += t.amount;
    else expenses += t.amount;
  }
  return {
    income,
    expenses,
    balance: income - expenses,
  };
}

/**
 * @param {Transaction[]} transactions
 * @param {{ category: string, type: string, query: string, sortField: 'date'|'amount', sortDir: 'asc'|'desc' }} filters
 */
export function filterAndSortTransactions(transactions, filters) {
  let list = [...transactions];
  const q = filters.query.trim().toLowerCase();
  if (q) {
    list = list.filter(
      (t) =>
        t.category.toLowerCase().includes(q) ||
        t.type.toLowerCase().includes(q) ||
        t.date.toLowerCase().includes(q) ||
        String(t.amount).includes(q) ||
        t.id.toLowerCase().includes(q)
    );
  }
  if (filters.category) {
    list = list.filter((t) => t.category === filters.category);
  }
  if (filters.type) {
    list = list.filter((t) => t.type === filters.type);
  }
  const dir = filters.sortDir === 'asc' ? 1 : -1;
  list.sort((a, b) => {
    if (filters.sortField === 'amount') {
      return (a.amount - b.amount) * dir;
    }
    return (parseLocalNoon(a.date) - parseLocalNoon(b.date)) * dir;
  });
  return list;
}

/** @param {Transaction[]} transactions */
export function aggregateExpensesByCategory(transactions) {
  const map = new Map();
  for (const t of transactions) {
    if (t.type !== 'expense') continue;
    map.set(t.category, (map.get(t.category) || 0) + t.amount);
  }
  return [...map.entries()]
    .map(([name, value]) => ({ name, value: Math.round(value * 100) / 100 }))
    .sort((a, b) => b.value - a.value);
}

/**
 * Month key YYYY-MM in local timezone.
 * @param {string} isoDate
 */
export function monthKeyFromIsoDate(isoDate) {
  const d = new Date(isoDate + 'T12:00:00');
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

/**
 * @param {string} key YYYY-MM
 */
export function labelMonth(key) {
  const [y, m] = key.split('-').map(Number);
  const d = new Date(y, m - 1, 1);
  return d.toLocaleString(undefined, { month: 'short', year: 'numeric' });
}

/**
 * Cumulative balance at end of each month (sorted chronologically).
 * @param {Transaction[]} transactions
 */
export function cumulativeBalanceByMonth(transactions) {
  const byMonth = new Map();
  for (const t of transactions) {
    const k = monthKeyFromIsoDate(t.date);
    if (!byMonth.has(k)) byMonth.set(k, { income: 0, expenses: 0 });
    const bucket = byMonth.get(k);
    if (t.type === 'income') bucket.income += t.amount;
    else bucket.expenses += t.amount;
  }
  const keys = [...byMonth.keys()].sort();
  let running = 0;
  return keys.map((k) => {
    const { income, expenses } = byMonth.get(k);
    running += income - expenses;
    return {
      monthKey: k,
      label: labelMonth(k),
      balance: Math.round(running * 100) / 100,
      net: Math.round((income - expenses) * 100) / 100,
    };
  });
}

/**
 * Insights use full transaction list; amounts in local Number.
 * @param {Transaction[]} transactions
 */
export function computeInsights(transactions) {
  const byCat = aggregateExpensesByCategory(transactions);
  const topCategory = byCat.length
    ? { name: byCat[0].name, total: byCat[0].value }
    : null;

  const monthBuckets = new Map();
  for (const t of transactions) {
    const k = monthKeyFromIsoDate(t.date);
    if (!monthBuckets.has(k))
      monthBuckets.set(k, { income: 0, expenses: 0, txs: [] });
    const b = monthBuckets.get(k);
    b.txs.push(t);
    if (t.type === 'income') b.income += t.amount;
    else b.expenses += t.amount;
  }
  const months = [...monthBuckets.keys()].sort();
  const latest = months.length ? months[months.length - 1] : null;
  const prev = months.length > 1 ? months[months.length - 2] : null;

  let monthOverMonth = null;
  if (latest && prev) {
    const cur = monthBuckets.get(latest);
    const pr = monthBuckets.get(prev);
    monthOverMonth = {
      latestLabel: labelMonth(latest),
      prevLabel: labelMonth(prev),
      expenseDelta: cur.expenses - pr.expenses,
      incomeDelta: cur.income - pr.income,
    };
  }

  let largestExpenseThisMonth = null;
  if (latest) {
    const expenses = monthBuckets
      .get(latest)
      .txs.filter((t) => t.type === 'expense');
    if (expenses.length) {
      largestExpenseThisMonth = expenses.reduce((a, b) =>
        a.amount >= b.amount ? a : b
      );
    }
  }

  const summary = computeFinancialSummary(transactions);
  const savingsRate =
    summary.income > 0
      ? Math.round(
          ((summary.income - summary.expenses) / summary.income) * 1000
        ) / 10
      : null;

  return {
    topCategory,
    monthOverMonth,
    largestExpenseThisMonth,
    savingsRate,
  };
}

/**
 * @param {Transaction[]} transactions
 */
export function exportCsv(transactions) {
  const headers = ['date', 'amount', 'category', 'type'];
  const rows = transactions.map((t) =>
    [t.date, t.amount, `"${t.category.replace(/"/g, '""')}"`, t.type].join(',')
  );
  return [headers.join(','), ...rows].join('\n');
}

/**
 * @param {Transaction[]} transactions
 */
export function exportJson(transactions) {
  return JSON.stringify(transactions, null, 2);
}
