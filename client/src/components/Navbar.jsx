import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../state/AuthContext.jsx";

const Navbar = ({ unreadCount, theme, onToggleTheme }) => {
  const { user, logout } = useAuth();

  return (
    <div className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link to="/" className="text-xl font-semibold text-blue-600">
          MediTrack
        </Link>
        <div className="flex items-center gap-6 text-sm text-slate-600 dark:text-slate-300">
          <NavLink to="/" className={({ isActive }) => (isActive ? "text-blue-600" : "")}>
            Dashboard
          </NavLink>
          <NavLink to="/inventory" className={({ isActive }) => (isActive ? "text-blue-600" : "")}>
            Inventory
          </NavLink>
          <NavLink to="/transactions" className={({ isActive }) => (isActive ? "text-blue-600" : "")}>
            Supply Chain
          </NavLink>
          <NavLink to="/alerts" className={({ isActive }) => (isActive ? "text-blue-600" : "")}>
            Alerts
          </NavLink>
          <div className="relative">
            <span className="rounded-full bg-slate-100 px-3 py-1 dark:bg-slate-800">Alerts</span>
            {unreadCount > 0 && (
              <span className="absolute -right-3 -top-2 rounded-full bg-rose-500 px-2 py-0.5 text-xs text-white">
                {unreadCount}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-pressed={theme === "dark"}
            className="flex items-center gap-2"
          >
            <span className="text-xs">{theme === "dark" ? "Dark" : "Light"}</span>
            <span className="relative h-6 w-11 rounded-full bg-slate-200 dark:bg-slate-700">
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition ${
                  theme === "dark" ? "translate-x-5" : "translate-x-1"
                }`}
              />
            </span>
          </button>
          {user ? (
            <button
              type="button"
              onClick={logout}
              className="rounded-full border border-slate-200 px-3 py-1 dark:border-slate-700"
            >
              Logout
            </button>
          ) : (
            <NavLink to="/login">Login</NavLink>
          )}
        </div>
      </div>
    </div>
  );
};

export default Navbar;
