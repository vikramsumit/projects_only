import { useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import { TopBar } from './components/TopBar';
import { Toast } from './components/Toast';
import { HistoryPage } from './pages/HistoryPage';
import { LogInteractionPage } from './pages/LogInteractionPage';

type Theme = 'light' | 'dark';

export default function App() {
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem('theme') as Theme) || 'light');
  const [toast, setToast] = useState<{ message: string; tone: 'success' | 'error' | 'info' } | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  function showToast(message: string, tone: 'success' | 'error' | 'info' = 'info') {
    setToast({ message, tone });
    window.setTimeout(() => setToast(null), 4200);
  }

  return (
    <div className="app-grid-bg min-h-screen">
      <TopBar theme={theme} onToggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')} />
      <Routes>
        <Route path="/" element={<LogInteractionPage onToast={showToast} />} />
        <Route path="/history" element={<HistoryPage />} />
      </Routes>
      {toast && <Toast message={toast.message} tone={toast.tone} onClose={() => setToast(null)} />}
    </div>
  );
}
