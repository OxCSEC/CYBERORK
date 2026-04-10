import { useLocation } from "react-router-dom";
import { IntegrationHealthHeader } from "@/components/integration-health-header";

export function Topbar() {
  const location = useLocation();

  if (location.pathname.startsWith("/integration")) {
    return <IntegrationHealthHeader />;
  }

  return (
    <header className="overflow-hidden rounded-[14px] border border-line bg-panel/90 p-4 shadow-panel backdrop-blur sm:p-5">
      <div className="max-w-2xl">
        <h2 className="text-2xl font-bold text-text sm:text-3xl">Dashboard</h2>
      </div>
    </header>
  );
}
