import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NAV_ITEMS = [
  { to: "/", label: "Tableau de bord", end: true },
  { to: "/cheques", label: "Chèques" },
  { to: "/clients", label: "Clients" },
  { to: "/banques", label: "Banques" },
];

export function AppLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="grid min-h-svh grid-cols-1 lg:grid-cols-[15rem_1fr]">
      <aside className="hidden flex-col justify-between bg-ink-950 lg:flex">
        <div>
          <div className="flex items-center gap-3 px-6 pt-6 pb-8">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-accent-400 font-mono text-xs font-semibold text-ink-950">
              MC
            </div>
            <span className="font-mono text-[13px] tracking-wide text-ink-300">MLP · CHÈQUE</span>
          </div>

          <nav className="flex flex-col gap-0.5 px-3">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `rounded-md px-3 py-2 text-[14px] font-medium transition-colors ${
                    isActive
                      ? "bg-white/10 text-white"
                      : "text-ink-400 hover:bg-white/5 hover:text-ink-100"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="border-t border-white/10 px-6 py-5">
          <p className="truncate text-[13px] font-medium text-ink-100">{user?.name}</p>
          <p className="truncate text-[12px] text-ink-500">{user?.role}</p>
          <button
            onClick={() => logout()}
            className="mt-3 text-[12px] font-medium text-ink-400 transition-colors hover:text-accent-300"
          >
            Se déconnecter
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="border-b border-ink-200 bg-white lg:hidden">
          <div className="flex items-center justify-between px-6 py-4">
            <span className="font-mono text-[13px] tracking-wide text-ink-600">MLP · CHÈQUE</span>
            <button onClick={() => logout()} className="text-[13px] font-medium text-ink-500">
              Déconnexion
            </button>
          </div>
          <nav className="flex gap-1 overflow-x-auto px-4 pb-3">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors ${
                    isActive ? "bg-accent-50 text-accent-700" : "text-ink-500"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </header>

        <main className="flex-1 bg-ink-50 px-6 py-8 lg:px-10 lg:py-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
