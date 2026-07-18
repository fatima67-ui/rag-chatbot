import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { LayoutDashboard, MessageSquare, FileUp, Settings, User, LogOut, BookMarked } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import ThemeToggle from "./ThemeToggle";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/chat", label: "Chat", icon: MessageSquare },
  { to: "/upload", label: "Documents", icon: FileUp },
  { to: "/settings", label: "Settings", icon: Settings },
  { to: "/profile", label: "Profile", icon: User },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside className="w-64 shrink-0 h-screen sticky top-0 flex flex-col border-r border-brass-700/20 bg-ink-900 light:bg-parchment-100">
      <div className="px-6 py-6 flex items-center gap-2 border-b border-brass-700/20">
        <BookMarked size={22} className="text-brass-500" />
        <span className="font-display text-lg tracking-wide text-parchment-100 light:text-ink-900">
          Archive
        </span>
      </div>

      <nav className="flex-1 px-3 py-6 space-y-1">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                isActive
                  ? "bg-brass-500/15 text-brass-400 shadow-ledger"
                  : "text-parchment-300/70 hover:bg-ink-800 hover:text-parchment-100"
              }`
            }
          >
            <Icon size={17} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="px-3 pb-4 space-y-3">
        <ThemeToggle />
        <div className="flex items-center gap-3 px-3 py-2 rounded-md bg-ink-800/60">
          <div className="w-8 h-8 rounded-full bg-brass-600/30 flex items-center justify-center font-display text-brass-400 text-sm">
            {user?.full_name?.[0]?.toUpperCase() || "U"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-parchment-100 truncate">{user?.full_name}</p>
            <p className="text-[11px] text-parchment-300/50 truncate">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm text-parchment-300/70 hover:bg-signal-bad/10 hover:text-signal-bad transition-colors"
        >
          <LogOut size={16} />
          Log out
        </button>
      </div>
    </aside>
  );
}
