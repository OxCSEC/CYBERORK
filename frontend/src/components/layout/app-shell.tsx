import { Outlet } from "react-router-dom";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";

export function AppShell() {
  return (
    <div className="min-h-screen px-2 py-3 text-text md:px-3 lg:px-3">
      <div className="mx-auto max-w-[1880px] xl:pl-[252px]">
        <Sidebar />
        <main className="space-y-4 xl:space-y-5">
          <Topbar />
          <Outlet />
        </main>
      </div>
    </div>
  );
}
