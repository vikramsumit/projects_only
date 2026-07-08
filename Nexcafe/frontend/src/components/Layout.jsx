import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Monitor, Users, Clock, Calendar, Shield,
  BarChart3, Settings, LogOut, ShieldCheck, Menu, X, Moon, Sun,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const nav = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/stations', icon: Monitor, label: 'Stations' },
  { to: '/sessions', icon: Clock, label: 'Sessions' },
  { to: '/members', icon: Users, label: 'Members' },
  { to: '/bookings', icon: Calendar, label: 'Bookings' },
  { to: '/security', icon: Shield, label: 'Security' },
  { to: '/reports', icon: BarChart3, label: 'Reports' },
  { to: '/settings', icon: Settings, label: 'Settings', admin: true },
];

export default function Layout() {
  const { user, logout, isAdmin } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  function handleLogout() {
    logout();
    navigate('/login');
  }

  const ThemeIcon = theme === 'dark' ? Sun : Moon;

  return (
    <div className="app-shell">
      {mobileOpen && <button type="button" className="drawer-backdrop" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />}

      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''} ${collapsed ? 'sidebar-collapsed' : ''}`}>
        <div className="sidebar-logo">
          <div className="sidebar-brand">
            {/* <div className="sidebar-brand-icon">
              <ShieldCheck size={20} />
            </div> */}
            <button
              type="button"
              className="icon-btn hidden lg:grid"
              onClick={() => setCollapsed((value) => !value)}
              aria-label="Collapse sidebar"
            >
              <img
                src={new URL('../assets/vite.svg', import.meta.url).toString()}
                alt=""
                className="sidebar-collapse-icon"
              />
            </button>
            <div className="sidebar-collapsible">
              <h1 className="sidebar-title">CyberShield</h1>
              <p className="sidebar-caption">Operations Suite</p>
            </div>
          </div>
          {/* <button type="button" className="icon-btn hidden lg:grid" onClick={() => setCollapsed((value) => !value)} aria-label="Collapse sidebar">
            <Sparkles size={16} />
          </button> */}
        </div>

        <nav className="sidebar-nav">
          {nav.filter((item) => !item.admin || isAdmin).map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
            >
              <Icon size={18} />
              <span className="sidebar-collapsible" aria-hidden={collapsed}>
                {label}
              </span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-pill">
            <div className="user-avatar">{(user?.full_name || 'U').charAt(0).toUpperCase()}</div>
            <div className="sidebar-collapsible">
              <div className="font-semibold text-sm">{user?.full_name || 'Operator'}</div>
              <div className="text-xs text-slate-500 capitalize">{user?.role || 'admin'}</div>
            </div>
          </div>
          <button onClick={handleLogout} className="btn btn-secondary justify-center">
            <LogOut size={16} /> {!collapsed && 'Sign Out'}
          </button>
        </div>
      </aside>

      <main className="app-main">
        <header className="topbar">
          <div className="flex items-center gap-3">
            <button type="button" className="icon-btn lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open navigation">
              <Menu size={18} />
            </button>
            <div className="topbar-title" style="margin-left: 20px">
              <span className="eyebrow">Premium control center</span>
              <h2 className="page-title text-xl">Cybercafe management</h2>
            </div>
          </div>

          <div className="topbar-actions">
            <button type="button" className="icon-btn" onClick={toggleTheme} aria-label="Toggle theme">
              <ThemeIcon size={18} />
            </button>
            <div className="user-pill hidden md:flex">
              <div className="user-avatar">{(user?.full_name || 'U').charAt(0).toUpperCase()}</div>
              <div>
                <div className="font-semibold text-sm">{user?.full_name || 'Operator'}</div>
                <div className="text-xs text-slate-500">{user?.role || 'Admin'}</div>
              </div>
            </div>
          </div>
        </header>

        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
