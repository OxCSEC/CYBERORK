import { LayoutGrid, FolderKanban, PlugZap, Settings, Waypoints } from "lucide-react";
import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";

const items = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutGrid },
  { to: "/assets", label: "Assets", icon: FolderKanban },
  { to: "/workflow", label: "Workflow", icon: Waypoints },
  { to: "/integration", label: "Integration", icon: PlugZap },
  { to: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  return (
    <aside className="flex w-full flex-col rounded-[16px] border border-line bg-panel/95 px-3 py-4 shadow-panel backdrop-blur md:px-4 md:py-5 xl:fixed xl:bottom-3 xl:left-3 xl:top-3 xl:z-20 xl:w-[234px] xl:overflow-y-auto">
      <div className="mb-6 rounded-[12px] border border-line bg-panel2 px-3 py-4 text-text">
        <p className="break-words text-base font-extrabold uppercase tracking-[0.3em] text-accent2 sm:text-lg sm:tracking-[0.45em]">
          CYBERORK
        </p>
      </div>

      <nav className="space-y-2">
        {items.slice(0, 4).map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-[10px] px-3 py-3 text-sm font-medium text-muted transition hover:bg-panel2 hover:text-text",
                  isActive && "border border-[#2f4d74] bg-[#162236] text-text shadow-[0_12px_24px_rgba(3,8,20,0.28)]",
                )
              }
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <nav className="mt-6 xl:mt-auto">
        {items.slice(4).map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-[10px] px-3 py-3 text-sm font-medium text-muted transition hover:bg-panel2 hover:text-text",
                  isActive && "border border-[#2f4d74] bg-[#162236] text-text shadow-[0_12px_24px_rgba(3,8,20,0.28)]",
                )
              }
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
