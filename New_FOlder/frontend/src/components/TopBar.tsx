import { History, Moon, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';

interface TopBarProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export function TopBar({ theme, onToggleTheme }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-panel/92 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-3" aria-label="Open Log Interaction">
          <span className="flex h-9 w-9 items-center justify-center rounded-md border border-accent bg-panel2 text-sm font-bold text-primary">
            AI
          </span>
          <span>
            <span className="block text-base font-bold text-text">HCP Ledger CRM</span>
            <span className="block text-xs text-muted">Log HCP Interaction</span>
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <Link className="secondary-button hidden sm:inline-flex" to="/history">
            <History size={16} aria-hidden />
            History
          </Link>
          <button className="icon-button" type="button" onClick={onToggleTheme} aria-label="Toggle light and dark theme">
            {theme === 'dark' ? <Sun size={17} aria-hidden /> : <Moon size={17} aria-hidden />}
          </button>
          {/* <span className="rounded-md border border-border bg-panel2 px-3 py-2 text-xs font-semibold text-text">
            Rep: Alex Chen
          </span> */}
        </div>
      </div>
    </header>
  );
}
