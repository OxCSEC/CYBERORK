import { LayoutGrid, FolderKanban, PackageSearch, PanelLeftClose, PanelLeftOpen, PlugZap, ScanLine, Settings, ShieldAlert, Users, Waypoints, LogOut, X } from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/auth-context";

const items = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutGrid },
  { to: "/assets", label: "Assets", icon: FolderKanban },
  { to: "/vulnerability", label: "Vulnerability", icon: ShieldAlert },
  { to: "/sbom", label: "SBOM", icon: PackageSearch },
  { to: "/scan", label: "Scan", icon: ScanLine },
  { to: "/workflow", label: "Workflow", icon: Waypoints },
  { to: "/integration", label: "Integration", icon: PlugZap },
  { to: "/users", label: "Users", icon: Users },
  { to: "/settings", label: "Settings", icon: Settings },
];

type SidebarProps = {
  isOpen: boolean;
  isDesktop: boolean;
  isExpanded: boolean;
  onToggleCollapse: () => void;
  onClose: () => void;
};

export function Sidebar({ isOpen, isDesktop, isExpanded, onToggleCollapse, onClose }: SidebarProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
    onClose();
  };

  return (
    <aside
      className={cn(
        "fixed left-3 top-3 z-30 flex h-[calc(100vh-1.5rem)] w-[min(280px,calc(100vw-1.5rem))] flex-col overflow-y-auto rounded-[16px] border border-line bg-panel/95 px-3 py-4 shadow-panel backdrop-blur transition-[transform,width,padding] duration-300 md:px-4 md:py-5 xl:bottom-3",
        isDesktop ? "translate-x-0" : isOpen ? "translate-x-0" : "-translate-x-[120%]",
        isDesktop && isExpanded ? "xl:w-[234px]" : isDesktop ? "xl:w-[88px] xl:px-3" : "xl:w-[234px]",
      )}
      aria-hidden={!isDesktop && !isOpen}
    >
      <div
        className={cn(
          "mb-6 flex rounded-[12px] border border-line bg-panel2 px-3 py-4 text-text",
          isExpanded || !isDesktop ? "items-start justify-between gap-3" : "justify-center px-2 py-2",
        )}
      >
        {isExpanded || !isDesktop ? (
          <p
            className="break-words font-extrabold uppercase text-accent2 text-base tracking-[0.3em] sm:text-lg sm:tracking-[0.45em]"
          >
            CYBERORK
          </p>
        ) : null}
        <div className="flex shrink-0 items-center gap-2">
          {isDesktop ? (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-line bg-shell/40 text-muted transition hover:border-accent2/50 hover:text-text"
              aria-label={isExpanded ? "Collapse sidebar" : "Expand sidebar"}
              aria-expanded={isExpanded}
              title={isExpanded ? "Collapse sidebar" : "Expand sidebar"}
            >
              {isExpanded ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeftOpen className="h-4 w-4" />}
            </button>
          ) : null}
          {!isDesktop ? (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-line bg-shell/40 text-muted transition hover:text-text xl:hidden"
              aria-label="Close sidebar"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>
      </div>

      <nav className="space-y-2">
        {items.slice(0, 7).map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              title={!isExpanded && isDesktop ? item.label : undefined}
              onClick={() => {
                if (!isDesktop) {
                  onClose();
                }
              }}
              className={({ isActive }) =>
                cn(
                  "flex rounded-[10px] px-3 py-3 text-sm font-medium text-muted transition hover:bg-panel2 hover:text-text",
                  isExpanded || !isDesktop ? "items-center gap-3" : "justify-center px-2",
                  isActive && "border border-[#2f4d74] bg-[#162236] text-text shadow-[0_12px_24px_rgba(3,8,20,0.28)]",
                )
              }
            >
              <Icon className="h-4 w-4" />
              {isExpanded || !isDesktop ? <span>{item.label}</span> : null}
            </NavLink>
          );
        })}
      </nav>

      <nav className="mt-6 space-y-2 xl:mt-auto">
        {items.slice(7).map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              title={!isExpanded && isDesktop ? item.label : undefined}
              onClick={() => {
                if (!isDesktop) {
                  onClose();
                }
              }}
              className={({ isActive }) =>
                cn(
                  "flex rounded-[10px] px-3 py-3 text-sm font-medium text-muted transition hover:bg-panel2 hover:text-text",
                  isExpanded || !isDesktop ? "items-center gap-3" : "justify-center px-2",
                  isActive && "border border-[#2f4d74] bg-[#162236] text-text shadow-[0_12px_24px_rgba(3,8,20,0.28)]",
                )
              }
            >
              <Icon className="h-4 w-4" />
              {isExpanded || !isDesktop ? <span>{item.label}</span> : null}
            </NavLink>
          );
        })}

        {/* User Profile Card with Logout Button */}
        {user && (
          <div className="mt-6 border-t border-slate-700 pt-4">
            <div
              className={cn(
                "rounded-[10px] border border-cyan-500/30 bg-gradient-to-r from-cyan-600/20 to-blue-600/20",
                isExpanded || !isDesktop ? "p-3" : "p-2",
              )}
            >
              {(isExpanded || !isDesktop) ? (
                <>
                  <div className="mb-3">
                    <p className="truncate text-xs font-semibold text-text">{user.name}</p>
                    <p className="truncate text-xs capitalize text-slate-400">{user.role}</p>
                  </div>
                  <p className="mb-3 truncate text-xs text-slate-400">{user.email}</p>
                </>
              ) : (
                <div className="mb-2 text-center">
                  <p className="truncate text-[11px] font-semibold text-text" title={user.name}>
                    {user.name}
                  </p>
                </div>
              )}
              <button
                onClick={handleLogout}
                title={!isExpanded && isDesktop ? "Sign Out" : undefined}
                className={cn(
                  "flex rounded-[8px] border border-white/30 bg-white/10 text-xs font-medium text-white transition hover:bg-white/20",
                  isExpanded || !isDesktop ? "w-full items-center justify-center gap-2 px-3 py-2" : "w-full items-center justify-center px-2 py-2",
                )}
              >
                <LogOut className="h-4 w-4" />
                {isExpanded || !isDesktop ? <span>Sign Out</span> : null}
              </button>
            </div>
          </div>
        )}
      </nav>
    </aside>
  );
}
