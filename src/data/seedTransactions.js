/** @typedef {'income' | 'expense'} TxType */

import SEED_JSON from './seed.json';

/**
 * @type {import('../utils/transactions.js').Transaction[]}
 */
export const SEED_TRANSACTIONS = SEED_JSON;

export const CATEGORY_OPTIONS = [
  'Salary',
  'Freelance',
  'Rent',
  'Groceries',
  'Utilities',
  'Transport',
  'Dining',
  'Shopping',
  'Healthcare',
];
