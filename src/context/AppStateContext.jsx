import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { loadTransactions, persistTransactions } from '../services/mockApi.js';

const ROLE_KEY = 'finance-dashboard-role';
const THEME_KEY = 'finance-dashboard-theme';

/** @typedef {'viewer'|'admin'} UserRole */
/** @typedef {'light'|'dark'} Theme */

const defaultFilters = {
  category: '',
  type: '',
  query: '',
  sortField: /** @type {'date'|'amount'} */ ('date'),
  sortDir: /** @type {'asc'|'desc'} */ ('desc'),
};

/** @returns {UserRole} */
function readStoredRole() {
  try {
    const r = localStorage.getItem(ROLE_KEY);
    if (r === 'admin' || r === 'viewer') return r;
  } catch {
    /* private mode */
  }
  return 'viewer';
}

/** @returns {Theme} */
function readStoredTheme() {
  try {
    const t = localStorage.getItem(THEME_KEY);
    if (t === 'dark' || t === 'light') return t;
  } catch {
    /* private mode */
  }
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

const AppStateContext = createContext(null);

export function AppStateProvider({ children }) {
  const [transactions, setTransactions] = useState(
    /** @type {import('../utils/transactions.js').Transaction[]} */ ([])
  );
  const [loading, setLoading] = useState(true);
  const [hydrated, setHydrated] = useState(false);
  const [role, setRoleState] = useState(/** @type {UserRole} */ (readStoredRole));
  const [theme, setThemeState] = useState(/** @type {Theme} */ (readStoredTheme));
  const [filters, setFilters] = useState({ ...defaultFilters });
  const skipNextPersist = useRef(true);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const data = await loadTransactions();
      if (!cancelled) {
        setTransactions(data);
        setHydrated(true);
        setLoading(false);
        skipNextPersist.current = true;
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (skipNextPersist.current) {
      skipNextPersist.current = false;
      return;
    }
    let cancelled = false;
    const t = setTimeout(() => {
      persistTransactions(transactions).then(() => {
        if (!cancelled) {
          /* persisted */
        }
      });
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [transactions, hydrated]);

  const setRole = useCallback((/** @type {UserRole} */ r) => {
    setRoleState(r);
    try {
      localStorage.setItem(ROLE_KEY, r);
    } catch {
      /* ignore */
    }
  }, []);

  const setTheme = useCallback((/** @type {Theme} */ th) => {
    setThemeState(th);
  }, []);

  const addTransaction = useCallback(
    (/** @type {Omit<import('../utils/transactions.js').Transaction, 'id'>} */ payload) => {
      const id =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `tx-${Date.now()}`;
      setTransactions((prev) => [...prev, { ...payload, id }]);
    },
    []
  );

  const updateTransaction = useCallback(
    (/** @type {import('../utils/transactions.js').Transaction} */ tx) => {
      setTransactions((prev) => prev.map((p) => (p.id === tx.id ? tx : p)));
    },
    []
  );

  const removeTransaction = useCallback((/** @type {string} */ id) => {
    setTransactions((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const value = useMemo(
    () => ({
      transactions,
      loading,
      hydrated,
      role,
      setRole,
      theme,
      setTheme,
      filters,
      setFilters,
      updateFilter: (/** @type {Partial<typeof defaultFilters>} */ patch) => {
        setFilters((f) => ({ ...f, ...patch }));
      },
      resetFilters: () => setFilters({ ...defaultFilters }),
      addTransaction,
      updateTransaction,
      removeTransaction,
    }),
    [
      transactions,
      loading,
      hydrated,
      role,
      setRole,
      theme,
      setTheme,
      filters,
      addTransaction,
      updateTransaction,
      removeTransaction,
    ]
  );

  return (
    <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used within AppStateProvider');
  return ctx;
}
