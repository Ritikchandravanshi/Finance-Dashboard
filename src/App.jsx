import { AppStateProvider } from './context/AppStateContext.jsx';
import { AppShell } from './app/AppShell.jsx';

export default function App() {
  return (
    <AppStateProvider>
      <AppShell />
    </AppStateProvider>
  );
}
