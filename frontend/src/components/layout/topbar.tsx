import { Activity, Database, Globe, Server, ShieldCheck } from "lucide-react";
import { serviceHealth } from "@/lib/mock-data";

export function Topbar() {
  return (
    <header className="overflow-hidden rounded-[14px] border border-line bg-panel/90 p-4 shadow-panel backdrop-blur sm:p-5">
      <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold text-text sm:text-3xl">Service Healthcheck Console</h2>
        </div>

        <div className="grid gap-2 sm:grid-cols-2 2xl:grid-cols-4">
          {serviceHealth.map((service) => {
            const Icon =
              service.name === "Frontend Gateway"
                ? Globe
                : service.name === "Backend API"
                  ? ShieldCheck
                  : service.name === "PostgreSQL"
                    ? Database
                    : Server;

            return (
              <div key={service.name} className="flex min-w-0 items-center gap-2 rounded-full border border-line/70 bg-shell/30 px-3 py-2">
                <Icon className="h-3.5 w-3.5 shrink-0 text-accent2" />
                <span className="truncate text-[11px] font-semibold uppercase tracking-[0.18em] text-text/85">{service.name}</span>
                <span
                  className={
                    service.tone === "success"
                      ? "ml-auto h-2 w-2 shrink-0 rounded-full bg-success"
                      : "ml-auto h-2 w-2 shrink-0 rounded-full bg-warn"
                  }
                />
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        <div className="flex items-center gap-2 rounded-full border border-line/70 bg-shell/30 px-3 py-2">
          <Globe className="h-3.5 w-3.5 shrink-0 text-accent2" />
          <span className="truncate text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">Gateway Latency</span>
          <span className="ml-auto text-sm font-semibold text-text">84 ms</span>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-line/70 bg-shell/30 px-3 py-2">
          <Database className="h-3.5 w-3.5 shrink-0 text-accent2" />
          <span className="truncate text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">DB Connections</span>
          <span className="ml-auto text-sm font-semibold text-text">18 / 50</span>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-line/70 bg-shell/30 px-3 py-2">
          <Activity className="h-3.5 w-3.5 shrink-0 text-accent2" />
          <span className="truncate text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">Worker Queue</span>
          <span className="ml-auto text-sm font-semibold text-text">2 Running</span>
        </div>
      </div>
    </header>
  );
}
