import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { cn } from "@/lib/utils";

export function AppShell() {
  const location = useLocation();
  const isDashboardRoute = location.pathname === "/" || location.pathname.startsWith("/dashboard");
  const isIntegrationRoute = location.pathname.startsWith("/integration");
  const showTopbar =
    isDashboardRoute || isIntegrationRoute;
  const [isDesktop, setIsDesktop] = useState(() => window.matchMedia("(min-width: 1280px)").matches);
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => window.matchMedia("(min-width: 1280px)").matches);
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(() => window.matchMedia("(min-width: 1280px)").matches);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 1280px)");

    const syncLayout = (event: MediaQueryListEvent | MediaQueryList) => {
      setIsDesktop(event.matches);
      setIsSidebarOpen(event.matches);
      setIsSidebarExpanded(event.matches);
    };

    syncLayout(mediaQuery);

    const handleChange = (event: MediaQueryListEvent) => syncLayout(event);
    mediaQuery.addEventListener("change", handleChange);

    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    if (!isDesktop) {
      setIsSidebarOpen(false);
    }
  }, [isDesktop, location.pathname]);

  const handleSidebarToggle = () => {
    if (isDesktop) {
      setIsSidebarExpanded((current) => !current);
      return;
    }

    setIsSidebarOpen((current) => !current);
  };

  return (
    <div className="min-h-screen px-2 py-3 text-text md:px-3 lg:px-3">
      {!isDesktop && isSidebarOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-20 bg-[#020817]/70 backdrop-blur-[2px]"
          onClick={() => setIsSidebarOpen(false)}
          aria-label="Close sidebar overlay"
        />
      ) : null}

      <div
        className={cn(
          "mx-auto max-w-[1880px] transition-[padding] duration-300",
          isDesktop ? (isSidebarExpanded ? "xl:pl-[252px]" : "xl:pl-[106px]") : "xl:pl-0",
        )}
      >
        <Sidebar
          isOpen={isSidebarOpen}
          isDesktop={isDesktop}
          isExpanded={isSidebarExpanded}
          onToggleCollapse={handleSidebarToggle}
          onClose={() => setIsSidebarOpen(false)}
        />
        <main className="min-w-0 space-y-4 xl:space-y-5">
          {showTopbar ? <Topbar /> : null}
          <Outlet />
        </main>
      </div>
    </div>
  );
}
