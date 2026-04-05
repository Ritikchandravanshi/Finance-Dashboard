import { useState } from 'react';
import { useAppState } from '../context/AppStateContext.jsx';
import { OverviewSection } from '../components/dashboard/OverviewSection.jsx';
import { TransactionsSection } from '../components/transactions/TransactionsSection.jsx';
import { InsightsSection } from '../components/insights/InsightsSection.jsx';
import { LoadingScreen } from '../components/layout/LoadingScreen.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Select } from '../components/ui/Select.jsx';
import styles from './AppShell.module.css';

const NAV = [
  { id: 'overview', label: 'Overview' },
  { id: 'transactions', label: 'Transactions' },
  { id: 'insights', label: 'Insights' },
];

export function AppShell() {
  const { loading, transactions, role, setRole, theme, setTheme } = useAppState();
  const [active, setActive] = useState(/** @type {'overview'|'transactions'|'insights'} */ ('overview'));
  const [navOpen, setNavOpen] = useState(false);

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <div className={styles.shell}>
      <aside
        id="app-sidebar"
        className={`${styles.sidebar} ${navOpen ? styles.sidebarOpen : ''}`}
      >
        <div className={styles.brand}>
          <span className={styles.logo} aria-hidden />
          <div>
            <span className={styles.brandName}>FinScope</span>
            <span className={styles.brandTag}>Dashboard</span>
          </div>
        </div>
        <nav className={styles.nav} aria-label="Main">
          {NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`${styles.navBtn} ${active === item.id ? styles.navActive : ''}`}
              aria-current={active === item.id ? 'page' : undefined}
              onClick={() => {
                setActive(item.id);
                setNavOpen(false);
              }}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </aside>

      {navOpen ? (
        <button
          type="button"
          className={styles.scrim}
          aria-label="Close menu"
          onClick={() => setNavOpen(false)}
        />
      ) : null}

      <div className={styles.mainCol}>
        <header className={styles.topbar}>
          <button
            type="button"
            className={styles.menuBtn}
            onClick={() => setNavOpen((o) => !o)}
            aria-expanded={navOpen}
            aria-controls="app-sidebar"
          >
            Menu
          </button>

          <div className={styles.controls}>
            <Select
              id="finance-role-select"
              name="role"
              label="Role"
              value={role}
              onChange={(e) =>
                setRole(/** @type {'viewer'|'admin'} */ (e.target.value))
              }
              className={styles.roleSelect}
            >
              <option value="viewer">Viewer (read-only)</option>
              <option value="admin">Admin (edit data)</option>
            </Select>

            <div className={styles.themeToggle}>
              <span id="theme-label" className={styles.themeLabel}>
                Theme
              </span>
              <div
                className={styles.toggleTrack}
                role="switch"
                aria-checked={theme === 'dark'}
                aria-labelledby="theme-label"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setTheme(theme === 'dark' ? 'light' : 'dark');
                  }
                }}
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              >
                <span className={styles.toggleKnob} data-on={theme === 'dark'} />
              </div>
            </div>
          </div>
        </header>

        <main className={styles.main}>
          {active === 'overview' ? <OverviewSection transactions={transactions} /> : null}
          {active === 'transactions' ? <TransactionsSection /> : null}
          {active === 'insights' ? <InsightsSection transactions={transactions} /> : null}
        </main>

        <footer className={styles.footer}>
          <span>Mock data · local persistence · React + CSS</span>
          <Button type="button" variant="ghost" onClick={() => setActive('overview')}>
            Back to overview
          </Button>
        </footer>
      </div>
    </div>
  );
}
