import { sanitizeTransactions } from '../utils/transactions.js';

const STORAGE_KEY = 'finance-dashboard-transactions';

function delay(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

/**
 * Load seed data through a real `fetch` (relative to this module — works with Vite bundling).
 * Mirrors a simple JSON mock API response.
 */
async function fetchSeedTransactions() {
  const res = await fetch(new URL('../data/seed.json', import.meta.url), {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new Error(`Mock API: ${res.status}`);
  }
  const data = await res.json();
  return Array.isArray(data) ? sanitizeTransactions(data) : [];
}

/**
 * Simulates loading: short delay, then storage or mock API (fetch JSON).
 * @returns {Promise<import('../utils/transactions.js').Transaction[]>}
 */
export async function loadTransactions() {
  await delay(420);
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw != null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return sanitizeTransactions(parsed);
      }
    }
  } catch {
    /* corrupt storage: fall through to seed */
  }
  return fetchSeedTransactions();
}

/**
 * @param {import('../utils/transactions.js').Transaction[]} transactions
 */
export async function persistTransactions(transactions) {
  await delay(80);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  } catch (e) {
    console.warn('Could not persist transactions (storage full or disabled)', e);
  }
}
