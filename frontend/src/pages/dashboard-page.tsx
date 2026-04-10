import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { DashboardSummary, getDashboardSummary } from "@/lib/api";
import { activityFeed, riskBoard } from "@/lib/mock-data";

export function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadSummary() {
      setIsLoading(true);
      setError(null);
      try {
        setSummary(await getDashboardSummary());
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Dashboard summary could not be loaded.");
      } finally {
        setIsLoading(false);
      }
    }

    void loadSummary();
  }, []);

  const dashboardStats = [
    {
      title: "Application Inventory",
      value: isLoading || !summary ? "..." : String(summary.totalAssets),
      change: "Repositories synchronized into inventory",
    },
    {
      title: "Total Scans",
      value: isLoading || !summary ? "..." : String(summary.totalScans),
      change: "All persisted scanner executions",
    },
    {
      title: "Running Scans",
      value: isLoading || !summary ? "..." : String(summary.runningScans),
      change: "Jobs currently in progress",
    },
    {
      title: "Failed Scans",
      value: isLoading || !summary ? "..." : String(summary.failedScans),
      change: "Executions needing attention",
    },
  ];

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {dashboardStats.map((stat) => (
          <Card key={stat.title}>
            <p className="text-sm text-muted">{stat.title}</p>
            <p className="mt-4 break-words text-3xl font-extrabold text-text sm:text-4xl">{stat.value}</p>
            <p className="mt-3 text-sm text-accent2">{stat.change}</p>
          </Card>
        ))}
      </section>

      {error ? <div className="rounded-[12px] border border-[#4a2830] bg-[#23151b] px-4 py-3 text-sm text-danger">{error}</div> : null}

      <section className="grid gap-6">
        <Card>
          <p className="text-lg font-semibold text-text">Risk Snapshot</p>
          <div className="mt-6 grid gap-3 md:grid-cols-3">
            {riskBoard.map((item) => (
              <div key={item.label} className="rounded-[12px] border border-line bg-shell p-4">
                <p className="text-sm text-muted">{item.label}</p>
                <p
                  className={`mt-2 text-2xl font-bold ${
                    item.tone === "danger" ? "text-danger" : item.tone === "warn" ? "text-warn" : "text-success"
                  }`}
                >
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Card className="h-full">
          <p className="text-lg font-semibold text-text">Recent Activity</p>
          <div className="mt-6 space-y-3">
            {activityFeed.map((item) => (
              <div key={item.label} className="rounded-[12px] border border-line bg-shell p-4">
                <p className="font-semibold text-text">{item.label}</p>
                <p className="mt-1 text-sm text-muted">{item.time}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="h-full">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-lg font-semibold text-text">Application Map</p>
              <p className="mt-2 text-sm text-muted">Reserved area for service graph, exposure lanes and ownership overlays.</p>
            </div>
            <Badge className="border-[#21466f] bg-[#11243a] text-accent2">Topology View</Badge>
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_0.8fr_1fr]">
            <div className="rounded-[12px] border border-line bg-shell p-4">
              <p className="text-xs uppercase tracking-[0.25em] text-muted">Ingress</p>
              <div className="mt-4 space-y-3">
                <div className="rounded-[8px] border border-[#3d2b34] bg-[#23151b] px-3 py-2 text-danger">customer-portal</div>
                <div className="rounded-[8px] border border-[#25496a] bg-[#102033] px-3 py-2 text-accent2">public-api</div>
              </div>
            </div>

            <div className="rounded-[12px] border border-line bg-panel2 p-4">
              <p className="text-xs uppercase tracking-[0.25em] text-muted">Core Services</p>
              <div className="mt-4 space-y-3">
                <div className="rounded-[8px] border border-line bg-shell px-3 py-2 text-text">gateway-api</div>
                <div className="rounded-[8px] border border-line bg-shell px-3 py-2 text-text">payments-service</div>
                <div className="rounded-[8px] border border-line bg-shell px-3 py-2 text-text">identity-service</div>
              </div>
            </div>

            <div className="rounded-[12px] border border-line bg-shell p-4">
              <p className="text-xs uppercase tracking-[0.25em] text-muted">Data Layer</p>
              <div className="mt-4 space-y-3">
                <div className="rounded-[8px] border border-[#1d4b32] bg-[#102419] px-3 py-2 text-success">vault-secrets</div>
                <div className="rounded-[8px] border border-line bg-panel px-3 py-2 text-text">orders-db</div>
              </div>
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}
