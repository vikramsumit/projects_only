import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Bell,
  Boxes,
  CalendarDays,
  KanbanSquare,
  LogOut,
  Menu,
  Moon,
  Settings,
  Sparkles,
  Sun,
} from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { roleLabels } from "../../lib/constants";
import { Button } from "../ui/Button";
import { CommandPalette } from "../command/CommandPalette";

const navigation = [
  { label: "Overview", href: "/app", icon: Boxes },
  { label: "Kanban", href: "/app/kanban", icon: KanbanSquare },
  { label: "Calendar", href: "/app/calendar", icon: CalendarDays },
  { label: "AI Assistant", href: "/app/ai", icon: Sparkles },
  { label: "Settings", href: "/app/settings", icon: Settings },
];

export const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-ink-50 text-ink-900 dark:bg-ink-900 dark:text-white">
      <CommandPalette />
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-68 border-r border-ink-100 bg-white px-4 py-5 dark:border-white/10 dark:bg-ink-900 lg:block">
        <div className="flex items-center gap-3 px-2">
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-ink-900 text-white dark:bg-white dark:text-ink-900">
            D
          </div>
          <div>
            <p className="font-semibold">DevForge AI</p>
            <p className="muted-text text-xs">Project Engineering</p>
          </div>
        </div>
        <nav className="mt-8 space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.href}
                to={item.href}
                end={item.href === "/app"}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? "bg-ink-900 text-white dark:bg-white dark:text-ink-900"
                      : "text-ink-600 hover:bg-ink-100 dark:text-ink-100 dark:hover:bg-white/10"
                  }`
                }
              >
                <Icon size={18} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </aside>
      <div className="lg:pl-68">
        <header className="sticky top-0 z-20 border-b border-ink-100 bg-white/80 px-4 py-3 backdrop-blur dark:border-white/10 dark:bg-ink-900/80 sm:px-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                className="px-3 lg:hidden"
                aria-label="Open navigation"
              >
                <Menu size={18} />
              </Button>
              <div>
                <p className="text-sm font-semibold">
                  Engineering Command Center
                </p>
                <p className="muted-text text-xs">Press Ctrl+K for commands</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                className="px-3"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                aria-label="Toggle theme"
              >
                {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
              </Button>
              <Button
                variant="ghost"
                className="px-3"
                aria-label="Notifications"
              >
                <Bell size={18} />
              </Button>
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold">{user?.name}</p>
                <p className="muted-text text-xs">
                  {roleLabels[user?.role] || user?.role}
                </p>
              </div>
              <Button
                variant="secondary"
                className="px-3"
                onClick={handleLogout}
                aria-label="Logout"
              >
                <LogOut size={18} />
              </Button>
            </div>
          </div>
        </header>
        <motion.main
          className="px-4 py-6 sm:px-6 lg:px-8"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
        >
          <Outlet />
        </motion.main>
      </div>
    </div>
  );
};
