import { useState } from "react";
import { CheckCircle2, LoaderCircle, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type ToolKey = "sast" | "dast" | "sca";
type SyncState = "idle" | "syncing" | "success";

type ToolConfig = {
  title: string;
  tool: string;
  image: string;
  endpointLabel: string;
  tokenLabel: string;
  placeholderEndpoint: string;
  placeholderToken: string;
};

const toolConfigs: Record<ToolKey, ToolConfig> = {
  sast: {
    title: "SAST Integration",
    tool: "Semgrep",
    image: "semgrep/semgrep:latest",
    endpointLabel: "Registry / Endpoint",
    tokenLabel: "Access Token",
    placeholderEndpoint: "https://registry-1.docker.io/v2/",
    placeholderToken: "semgrep-access-token",
  },
  dast: {
    title: "DAST Integration",
    tool: "OWASP ZAP",
    image: "owasp/zap2docker-stable",
    endpointLabel: "Target URL",
    tokenLabel: "API Key",
    placeholderEndpoint: "https://staging.example.com",
    placeholderToken: "zap-api-key",
  },
  sca: {
    title: "SCA Integration",
    tool: "Trivy",
    image: "aquasec/trivy:latest",
    endpointLabel: "Image Registry",
    tokenLabel: "Registry Token",
    placeholderEndpoint: "registry.example.com/security",
    placeholderToken: "trivy-registry-token",
  },
};

export function IntegrationPage() {
  const [syncStates, setSyncStates] = useState<Record<ToolKey, SyncState>>({
    sast: "idle",
    dast: "idle",
    sca: "idle",
  });

  const handleSync = (tool: ToolKey) => {
    setSyncStates((current) => ({ ...current, [tool]: "syncing" }));

    window.setTimeout(() => {
      setSyncStates((current) => ({ ...current, [tool]: "success" }));
    }, 1100);
  };

  return (
    <div className="space-y-6">
      <Card>
        <p className="text-sm uppercase tracking-[0.3em] text-accent2">Integration Control</p>
        <h3 className="mt-3 text-2xl font-bold text-text sm:text-3xl">Security Scanner Integrations</h3>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-muted">
          SAST, DAST ve SCA araçlarının bağlantı bilgilerini bu panelden tanımlayabilir, ardından `Sync` ile erişim ve entegrasyon
          doğrulamasını başlatabilirsin.
        </p>
      </Card>

      <section className="grid gap-6 xl:grid-cols-3">
        {(Object.entries(toolConfigs) as Array<[ToolKey, ToolConfig]>).map(([key, config]) => {
          const state = syncStates[key];

          return (
            <Card key={key} className="flex h-full flex-col">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-lg font-semibold text-text">{config.title}</p>
                  <p className="mt-2 text-sm text-muted">{config.tool}</p>
                </div>
                <div className="rounded-full border border-line bg-shell/40 p-2">
                  <ShieldCheck className="h-4 w-4 text-accent2" />
                </div>
              </div>

              <div className="mt-6 space-y-4">
                <div className="rounded-[12px] border border-line bg-shell p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-muted">{config.endpointLabel}</p>
                  <input
                    className="mt-3 w-full rounded-[10px] border border-line bg-panel2 px-3 py-2 text-sm text-text outline-none placeholder:text-muted/60"
                    placeholder={config.placeholderEndpoint}
                  />
                </div>

                <div className="rounded-[12px] border border-line bg-shell p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-muted">{config.tokenLabel}</p>
                  <input
                    type="password"
                    className="mt-3 w-full rounded-[10px] border border-line bg-panel2 px-3 py-2 text-sm text-text outline-none placeholder:text-muted/60"
                    placeholder={config.placeholderToken}
                  />
                </div>

                <div className="rounded-[12px] border border-line bg-shell p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-muted">Docker Image</p>
                  <p className="mt-3 text-sm font-medium text-text">{config.image}</p>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between gap-3">
                <div className="text-xs uppercase tracking-[0.18em] text-muted">
                  {state === "success" ? "Connection Verified" : state === "syncing" ? "Checking Connection" : "Awaiting Sync"}
                </div>
                <Button onClick={() => handleSync(key)} disabled={state === "syncing"}>
                  {state === "syncing" ? (
                    <>
                      <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                      Syncing
                    </>
                  ) : state === "success" ? (
                    <>
                      <CheckCircle2 className="mr-2 h-4 w-4" />
                      Synced
                    </>
                  ) : (
                    "Sync"
                  )}
                </Button>
              </div>
            </Card>
          );
        })}
      </section>
    </div>
  );
}
