import { FormEvent, useEffect, useState } from "react";
import { CheckCircle2, GitBranch, LoaderCircle, ShieldCheck, Waypoints } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  GitLabConnection,
  createGitLabConnection,
  formatDateTime,
  getGitLabConnections,
  testGitLabConnection,
} from "@/lib/api";

const supportedScanners = [
  {
    title: "Semgrep",
    detail: "Static code analysis for repository patterns and secure coding guardrails.",
    image: "semgrep/semgrep:latest",
  },
  {
    title: "Syft",
    detail: "SBOM generation for package inventory and software composition visibility.",
    image: "anchore/syft:latest",
  },
  {
    title: "Trivy",
    detail: "Filesystem dependency vulnerability scanning on the checked-out repository.",
    image: "aquasec/trivy:latest",
  },
];

export function IntegrationPage() {
  const [connections, setConnections] = useState<GitLabConnection[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: "Primary GitLab",
    baseUrl: "https://gitlab.example.com/api/v4",
    token: "",
    groupPath: "",
    enabled: true,
  });

  async function loadConnections() {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getGitLabConnections();
      setConnections(data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "GitLab connections could not be loaded.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadConnections();
  }, []);

  async function handleTestConnection() {
    setIsTesting(true);
    setError(null);
    setMessage(null);
    try {
      const result = await testGitLabConnection(formData);
      setMessage(result.message + (result.success ? ` (${result.projectCount} projects visible)` : ""));
    } catch (testError) {
      setError(testError instanceof Error ? testError.message : "Connection test failed.");
    } finally {
      setIsTesting(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);
    setMessage(null);
    try {
      await createGitLabConnection(formData);
      setMessage("GitLab connection saved successfully.");
      setFormData((current) => ({ ...current, token: "" }));
      await loadConnections();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "GitLab connection could not be saved.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-accent2">GitLab Intake</p>
              <h3 className="mt-3 text-2xl font-bold text-text sm:text-3xl">GitLab Connection</h3>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">
                Define the GitLab API connection used for repository inventory and manual scan execution.
              </p>
            </div>
            <div className="rounded-full border border-line bg-shell/40 p-2">
              <GitBranch className="h-4 w-4 text-accent2" />
            </div>
          </div>

          <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-xs uppercase tracking-[0.2em] text-muted">Connection Name</label>
                <input
                  type="text"
                  className="w-full rounded-[10px] border border-line bg-shell px-3 py-2 text-sm text-text outline-none placeholder:text-muted/60 focus:border-accent2"
                  value={formData.name}
                  onChange={(event) => setFormData((current) => ({ ...current, name: event.target.value }))}
                />
              </div>
              <div>
                <label className="mb-2 block text-xs uppercase tracking-[0.2em] text-muted">Group Path</label>
                <input
                  type="text"
                  className="w-full rounded-[10px] border border-line bg-shell px-3 py-2 text-sm text-text outline-none placeholder:text-muted/60 focus:border-accent2"
                  placeholder="platform/security"
                  value={formData.groupPath}
                  onChange={(event) => setFormData((current) => ({ ...current, groupPath: event.target.value }))}
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs uppercase tracking-[0.2em] text-muted">GitLab API Base URL</label>
              <input
                type="text"
                className="w-full rounded-[10px] border border-line bg-shell px-3 py-2 text-sm text-text outline-none placeholder:text-muted/60 focus:border-accent2"
                value={formData.baseUrl}
                onChange={(event) => setFormData((current) => ({ ...current, baseUrl: event.target.value }))}
              />
            </div>

            <div>
              <label className="mb-2 block text-xs uppercase tracking-[0.2em] text-muted">Private Token</label>
              <input
                type="password"
                className="w-full rounded-[10px] border border-line bg-shell px-3 py-2 text-sm text-text outline-none placeholder:text-muted/60 focus:border-accent2"
                placeholder="glpat-..."
                value={formData.token}
                onChange={(event) => setFormData((current) => ({ ...current, token: event.target.value }))}
              />
            </div>

            {message ? <div className="rounded-[10px] border border-[#1d4b32] bg-[#102419] px-4 py-3 text-sm text-success">{message}</div> : null}
            {error ? <div className="rounded-[10px] border border-[#4a2830] bg-[#23151b] px-4 py-3 text-sm text-danger">{error}</div> : null}

            <div className="flex flex-wrap gap-3">
              <Button type="button" onClick={() => void handleTestConnection()} disabled={isTesting || isSubmitting}>
                {isTesting ? (
                  <>
                    <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                    Testing
                  </>
                ) : (
                  "Test Connection"
                )}
              </Button>
              <Button type="submit" disabled={isSubmitting || isTesting}>
                {isSubmitting ? (
                  <>
                    <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                    Saving
                  </>
                ) : (
                  "Save Connection"
                )}
              </Button>
            </div>
          </form>
        </Card>

        <Card>
          <p className="text-sm uppercase tracking-[0.3em] text-accent2">Registered Connections</p>
          <h3 className="mt-3 text-2xl font-bold text-text sm:text-3xl">Connection Inventory</h3>
          <p className="mt-3 text-sm leading-7 text-muted">This view shows GitLab connections stored in the backend together with their latest synchronization status.</p>

          <div className="mt-8 space-y-4">
            {isLoading ? (
              <div className="rounded-[12px] border border-line bg-shell p-4 text-sm text-muted">Connections are loading...</div>
            ) : connections.length === 0 ? (
              <div className="rounded-[12px] border border-dashed border-line bg-shell p-4 text-sm text-muted">
                No GitLab connection has been registered yet.
              </div>
            ) : (
              connections.map((connection) => (
                <div key={connection.id} className="rounded-[12px] border border-line bg-shell p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-text">{connection.name}</p>
                      <p className="mt-1 text-sm text-muted">{connection.baseUrl}</p>
                    </div>
                    <div className="rounded-full border border-[#21466f] bg-[#11243a] px-3 py-1 text-xs uppercase tracking-[0.18em] text-accent2">
                      {connection.enabled ? "Enabled" : "Disabled"}
                    </div>
                  </div>
                  <div className="mt-4 grid gap-3 text-sm text-muted md:grid-cols-2">
                    <div>Group: {connection.groupPath || "Membership projects"}</div>
                    <div>Token: {connection.maskedToken}</div>
                    <div>Last Sync: {formatDateTime(connection.lastSyncAt)}</div>
                    <div>Status: {connection.lastSyncStatus || "Not synced yet"}</div>
                  </div>
                  {connection.lastSyncMessage ? <p className="mt-3 text-sm text-text/80">{connection.lastSyncMessage}</p> : null}
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        {supportedScanners.map((scanner) => (
          <Card key={scanner.title} className="flex h-full flex-col">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-lg font-semibold text-text">{scanner.title}</p>
                <p className="mt-2 text-sm text-muted">{scanner.detail}</p>
              </div>
              <div className="rounded-full border border-line bg-shell/40 p-2">
                <Waypoints className="h-4 w-4 text-accent2" />
              </div>
            </div>

            <div className="mt-6 space-y-2 text-sm text-muted">
              <div>Runtime: Docker adapter</div>
              <div>Image: {scanner.image}</div>
              <div className="flex items-center gap-2 text-success">
                <CheckCircle2 className="h-4 w-4" />
                Backend-controlled execution plan enabled
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
