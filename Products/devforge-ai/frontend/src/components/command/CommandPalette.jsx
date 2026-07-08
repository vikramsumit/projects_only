import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { LogOut, Moon, Search, Sun } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

export const CommandPalette = () => {
  const [open, setOpen] = useState(false);
  const { logout } = useAuth();
  const { setTheme } = useTheme();

  const commands = useMemo(
    () => [
      {
        label: "Switch to light mode",
        icon: Sun,
        action: () => setTheme("light"),
      },
      {
        label: "Switch to dark mode",
        icon: Moon,
        action: () => setTheme("dark"),
      },
      { label: "Sign out", icon: LogOut, action: logout },
    ],
    [logout, setTheme],
  );

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((current) => !current);
      }

      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-40 bg-ink-900/40 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={() => setOpen(false)}
        >
          <motion.div
            className="surface mx-auto mt-24 max-w-xl rounded-lg p-3"
            initial={{ y: 18, scale: 0.98 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 18, scale: 0.98 }}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="flex items-center gap-2 border-b border-ink-100 px-3 py-2 dark:border-white/10">
              <Search size={18} className="text-ink-400" />
              <input
                autoFocus
                className="w-full bg-transparent text-sm outline-none"
                placeholder="Run a command..."
              />
            </div>
            <div className="mt-2">
              {commands.map((command) => {
                const Icon = command.icon;
                return (
                  <button
                    key={command.label}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm hover:bg-ink-50 dark:hover:bg-white/10"
                    onClick={() => {
                      command.action();
                      setOpen(false);
                    }}
                  >
                    <Icon size={17} />
                    {command.label}
                  </button>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
};
