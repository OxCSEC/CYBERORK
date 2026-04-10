import { useEffect, useState } from "react";
import { Activity, Database, Globe, Server, ShieldCheck } from "lucide-react";

const API_BASE_URL = "/api";
const POLL_INTERVAL_MS = 30000;

type ServiceTone = "success" | "warn" | "danger";

type HealthService = {
  name: string;
  status: string;
  detail: string;
  tone: ServiceTone;
};

type HealthMetric = {
  label: string;
  value: string;
};

type HealthOverview = {
  services: HealthService[];
  metrics: HealthMetric[];
};

const fallbackHealth: HealthOverview = {
  services: [
    { name: "Frontend Gateway", status: "Healthy", detail: "UI loaded successfully", tone: "success" },
    { name: "Backend API", status: "Unavailable", detail: "Health endpoint not reachable", tone: "danger" },
    { name: "PostgreSQL", status: "Unavailable", detail: "Health endpoint not reachable", tone: "danger" },
    { name: "Scanner Runtime", status: "Unavailable", detail: "Health endpoint not reachable", tone: "danger" },
  ],
  metrics: [
    { label: "Gateway Latency", value: "--" },
    { label: "DB Connections", value: "--" },
    { label: "Worker Queue", value: "--" },
  ],
};

function mergeMetrics(metrics: HealthMetric[], gatewayLatency: string) {
  const metricMap = new Map(metrics.map((metric) => [metric.label, metric.value]));

  return [
    { label: "Gateway Latency", value: gatewayLatency },
    { label: "DB Connections", value: metricMap.get("DB Connections") ?? "--" },
    { label: "Worker Queue", value: metricMap.get("Worker Queue") ?? "--" },
  ];
}

export function IntegrationHealthHeader() {
  const [health, setHealth] = useState<HealthOverview>(fallbackHealth);

  useEffect(() => {
    let active = true;

    const loadHealth = async () => {
      const startedAt = performance.now();

      try {
        const response = await fetch(`${API_BASE_URL}/health`);
        if (!response.ok) {
          throw new Error(`Health request failed with ${response.status}`);
        }

        const payload = (await response.json()) as Omit<HealthOverview, "metrics"> & {
          metrics: Array<HealthMetric>;
        };

        if (!active) {
          return;
        }

        const gatewayLatency = `${Math.round(performance.now() - startedAt)} ms`;
        const metrics = mergeMetrics(payload.metrics, gatewayLatency);
        setHealth({ services: payload.services, metrics });
      } catch {
        if (!active) {
          return;
        }

        setHealth((current) => ({
          services: current.services.map((service) =>
            service.name === "Frontend Gateway"
              ? service
              : { ...service, status: "Unavailable", detail: "Health endpoint not reachable", tone: "danger" }
          ),
          metrics: mergeMetrics(current.metrics, "--"),
        }));
      }
    };

    loadHealth();
    const intervalId = window.setInterval(loadHealth, POLL_INTERVAL_MS);

    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, []);

  return (
    <header className="overflow-hidden rounded-[14px] border border-line bg-panel/90 p-4 shadow-panel backdrop-blur sm:p-5">
      <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
        <div className="max-w-2xl">
          <p className="text-sm uppercase tracking-[0.3em] text-accent2">Integration Control</p>
          <h2 className="mt-3 text-2xl font-bold text-text sm:text-3xl">Security Scanner Integrations</h2>
          <p className="mt-3 text-sm leading-7 text-muted">
            Healthcheck durumunu en ustte izleyebilir; SAST, DAST ve SCA araclarinin baglanti bilgilerini asagidan tanimlayip
            `Sync` ile erisim dogrulamasini baslatabilirsin.
          </p>
        </div>

        <div className="grid gap-2 sm:grid-cols-2 2xl:grid-cols-4">
          {health.services.map((service) => {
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
                      : service.tone === "warn"
                        ? "ml-auto h-2 w-2 shrink-0 rounded-full bg-warn"
                        : "ml-auto h-2 w-2 shrink-0 rounded-full bg-danger"
                  }
                />
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {health.metrics.map((metric) => {
          const Icon =
            metric.label === "Gateway Latency"
              ? Globe
              : metric.label === "DB Connections"
                ? Database
                : Activity;

          return (
            <div key={metric.label} className="flex items-center gap-2 rounded-full border border-line/70 bg-shell/30 px-3 py-2">
              <Icon className="h-3.5 w-3.5 shrink-0 text-accent2" />
              <span className="truncate text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">{metric.label}</span>
              <span className="ml-auto text-sm font-semibold text-text">{metric.value}</span>
            </div>
          );
        })}
      </div>
    </header>
  );
}
