import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Play, RefreshCw, X } from "lucide-react";
import { useAuth } from "@/components/auth-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Asset,
  ScanJobDetail,
  ScanJobStatus,
  ScanTool,
  formatDateTime,
  getAssets,
  getScanJobDetail,
  getScanJobs,
  startScanJob,
  syncAssets,
} from "@/lib/api";

const SCAN_TOOLS: { value: ScanTool; label: string; description: string }[] = [
  { value: "SEMGREP", label: "Semgrep", description: "Static analysis and code pattern checks" },
  { value: "SYFT", label: "Syft", description: "Generate CycloneDX SBOM from repository contents" },
  { value: "TRIVY", label: "Trivy", description: "Dependency vulnerability scan with cache-backed runtime" },
];

export function AssetsPage() {
  const { user } = useAuth();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isScanModalOpen, setIsScanModalOpen] = useState(false);
  const [scanAsset, setScanAsset] = useState<Asset | null>(null);
  const [scanBranch, setScanBranch] = useState("");
  const [selectedTools, setSelectedTools] = useState<ScanTool[]>(SCAN_TOOLS.map((tool) => tool.value));
  const [isStartingScan, setIsStartingScan] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [activeJobId, setActiveJobId] = useState<number | null>(null);
  const [activeJob, setActiveJob] = useState<ScanJobDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function hydratePage() {
      setIsLoading(true);
      setError(null);
      try {
        const [loadedAssets, jobs] = await Promise.all([getAssets(), getScanJobs()]);
        setAssets(loadedAssets);

        const activeJob = jobs.find((job) => job.status === "PENDING" || job.status === "RUNNING") ?? null;
        if (activeJob) {
          setActiveJobId(activeJob.id);
          setActiveJob(await getScanJobDetail(activeJob.id));
        } else {
          setActiveJobId(null);
          setActiveJob(null);
        }
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Assets could not be loaded.");
      } finally {
        setIsLoading(false);
      }
    }

    void hydratePage();
  }, []);

  useEffect(() => {
    if (!activeJobId) {
      return;
    }

    const timer = window.setInterval(() => {
      void refreshActiveJob(activeJobId, { silent: true });
    }, 5000);

    return () => window.clearInterval(timer);
  }, [activeJobId]);

  async function handleSync() {
    setIsSyncing(true);
    setError(null);
    try {
      setAssets(await syncAssets());
    } catch (syncError) {
      setError(syncError instanceof Error ? syncError.message : "GitLab sync failed.");
    } finally {
      setIsSyncing(false);
    }
  }

  async function refreshActiveJob(jobId: number, options?: { silent?: boolean }) {
    try {
      const [jobDetail, latestAssets] = await Promise.all([getScanJobDetail(jobId), getAssets()]);
      setActiveJob(jobDetail);
      setAssets(latestAssets);

      if (jobDetail.status !== "PENDING" && jobDetail.status !== "RUNNING") {
        setActiveJobId(null);
      }
    } catch (refreshError) {
      if (!options?.silent) {
        setScanError(refreshError instanceof Error ? refreshError.message : "Scan job status could not be refreshed.");
      }
    }
  }

  function openScanModal(asset: Asset) {
    setScanAsset(asset);
    setScanBranch(asset.defaultBranch);
    setSelectedTools(SCAN_TOOLS.map((tool) => tool.value));
    setScanError(null);
    setIsScanModalOpen(true);
  }

  function closeScanModal() {
    setIsScanModalOpen(false);
    setScanAsset(null);
    setScanBranch("");
    setSelectedTools(SCAN_TOOLS.map((tool) => tool.value));
  }

  function toggleTool(tool: ScanTool) {
    setSelectedTools((currentTools) =>
      currentTools.includes(tool)
        ? currentTools.filter((currentTool) => currentTool !== tool)
        : [...currentTools, tool],
    );
  }

  async function handleStartScan() {
    if (!scanAsset || selectedTools.length === 0) {
      return;
    }

    setIsStartingScan(true);
    setScanError(null);
    try {
      const job = await startScanJob({
        assetId: scanAsset.id,
        branch: scanBranch,
        tools: selectedTools,
        requestedByUserId: user?.id,
      });
      closeScanModal();
      setActiveJobId(job.id);
      await refreshActiveJob(job.id);
    } catch (startError) {
      setScanError(startError instanceof Error ? startError.message : "Scan job could not be started.");
    } finally {
      setIsStartingScan(false);
    }
  }

  const connectedGroups = new Set(assets.map((asset) => asset.namespace)).size;
  const scannedAssets = assets.filter((asset) => asset.lastScannedAt).length;
  const awaitingScan = assets.filter((asset) => !asset.lastScannedAt).length;
  const activeJobProgress = useMemo(() => {
    if (!activeJob || activeJob.progress.totalTools === 0) {
      return 0;
    }

    return Math.round(
      ((activeJob.progress.completedTools + activeJob.progress.failedTools) / activeJob.progress.totalTools) * 100,
    );
  }, [activeJob]);

  return (
    <div className="flex min-h-[calc(100dvh-2rem)] w-full min-w-0 flex-col space-y-6">
      <Card>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-accent2">Application Inventory</p>
            <h3 className="mt-3 text-2xl font-bold text-text sm:text-3xl">Asset Registry</h3>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-muted">
              Servislerini, namespace dagilimini, varsayilan branch bilgisini ve tarama hazirlik durumunu tek bir envanter ekraninda takip et.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/scan"
              className="inline-flex items-center justify-center rounded-[10px] border border-line bg-panel2 px-4 py-2.5 text-sm font-semibold text-text transition hover:bg-[#1d2940]"
            >
              Open Scan Center
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
            <Button onClick={() => void handleSync()} disabled={isSyncing}>
              <RefreshCw className="mr-2 h-4 w-4" />
              {isSyncing ? "Syncing..." : "Sync GitLab Projects"}
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <p className="text-sm text-muted">Connected Groups</p>
          <p className="mt-3 text-3xl font-bold text-text">{connectedGroups}</p>
        </Card>
        <Card>
          <p className="text-sm text-muted">Scanned Assets</p>
          <p className="mt-3 text-3xl font-bold text-success">{scannedAssets}</p>
        </Card>
        <Card>
          <p className="text-sm text-muted">Awaiting Scan</p>
          <p className="mt-3 text-3xl font-bold text-danger">{awaitingScan}</p>
        </Card>
      </div>

      {scanError ? <div className="rounded-[12px] border border-[#514122] bg-[#241d12] px-4 py-3 text-sm text-[#f3c969]">{scanError}</div> : null}

      {activeJob ? (
        <Card>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0">
              <p className="text-sm uppercase tracking-[0.3em] text-accent2">Active Scan Job</p>
              <h3 className="mt-3 text-2xl font-bold text-text">Job #{activeJob.id} for {activeJob.assetName}</h3>
              <p className="mt-2 text-sm text-muted">
                Branch {activeJob.branch} on commit {activeJob.commitSha || "workspace checkout pending"}
              </p>
              <p className="mt-2 text-sm text-muted">Requested by {activeJob.requestedBy || "anonymous"}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Badge className={badgeClassForJobStatus(activeJob.status)}>{activeJob.status}</Badge>
              <Link
                to="/scan"
                className="inline-flex items-center justify-center rounded-[10px] border border-line bg-panel2 px-4 py-2.5 text-sm font-semibold text-text transition hover:bg-[#1d2940]"
              >
                Open Full Queue
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="mt-6 h-2 overflow-hidden rounded-full bg-panel2">
            <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${activeJobProgress}%` }} />
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-4">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-muted">Progress</p>
              <p className="mt-2 text-lg font-semibold text-text">{activeJobProgress}%</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-muted">Pending / Running</p>
              <p className="mt-2 text-lg font-semibold text-text">
                {activeJob.progress.pendingTools} / {activeJob.progress.runningTools}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-muted">Completed / Failed</p>
              <p className="mt-2 text-lg font-semibold text-text">
                {activeJob.progress.completedTools} / {activeJob.progress.failedTools}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-muted">Artifacts</p>
              <p className="mt-2 text-lg font-semibold text-text">{activeJob.artifacts.length}</p>
            </div>
          </div>
        </Card>
      ) : null}

      <Card className="flex w-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-lg font-semibold text-text">Registered Repositories</p>
            <p className="mt-2 text-sm text-muted">Inventory tablosu repository metadatasi ve son tarama zamanini listeler.</p>
          </div>
          <div className="text-sm text-muted">{assets.length} assets</div>
        </div>

        {error ? <div className="mt-6 rounded-[12px] border border-[#4a2830] bg-[#23151b] px-4 py-3 text-sm text-danger">{error}</div> : null}

        <div className="mt-6 min-h-0 w-full min-w-0 flex-1 overflow-auto rounded-[12px] border border-line">
          <table className="w-full min-w-[940px] divide-y divide-line text-left text-sm">
            <thead className="bg-shell text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Repository</th>
                <th className="px-4 py-3 font-medium">Namespace</th>
                <th className="px-4 py-3 font-medium">Default Branch</th>
                <th className="px-4 py-3 font-medium">Visibility</th>
                <th className="px-4 py-3 font-medium">Last Sync</th>
                <th className="px-4 py-3 font-medium">Last Scan</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line bg-panel">
              {isLoading ? (
                <tr>
                  <td className="px-4 py-6 text-muted" colSpan={8}>
                    Asset inventory is loading...
                  </td>
                </tr>
              ) : assets.length === 0 ? (
                <tr>
                  <td className="px-4 py-6 text-muted" colSpan={8}>
                    No assets synced yet. Start with a GitLab connection and project sync.
                  </td>
                </tr>
              ) : (
                assets.map((asset) => (
                  <tr key={asset.id}>
                    <td className="px-4 py-4 font-semibold text-text">
                      <div>{asset.name}</div>
                      <div className="mt-1 text-xs text-muted">{asset.pathWithNamespace || asset.repositoryUrl}</div>
                    </td>
                    <td className="px-4 py-4 text-muted">{asset.namespace}</td>
                    <td className="px-4 py-4 text-muted">{asset.defaultBranch}</td>
                    <td className="px-4 py-4 text-muted">{asset.visibility || "Unknown"}</td>
                    <td className="px-4 py-4 text-muted">{formatDateTime(asset.lastSyncedAt)}</td>
                    <td className="px-4 py-4 text-muted">{formatDateTime(asset.lastScannedAt)}</td>
                    <td className="px-4 py-4">
                      <Badge className={asset.lastScannedAt ? "border-[#1d4b32] bg-[#102419] text-success" : "border-[#4a2830] bg-[#23151b] text-danger"}>
                        {asset.lastScannedAt ? "Scanned" : "Pending"}
                      </Badge>
                    </td>
                    <td className="px-4 py-4">
                      <Button variant="secondary" className="gap-2" onClick={() => openScanModal(asset)}>
                        <Play className="h-4 w-4" />
                        Start Scan
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {isScanModalOpen && scanAsset ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={closeScanModal} />
          <div className="relative z-10 w-full max-w-2xl rounded-[14px] border border-line bg-panel/95 p-6 shadow-panel backdrop-blur">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-accent2">Manual Scan</p>
                <h3 className="mt-1 text-xl font-bold text-text">{scanAsset.name}</h3>
                <p className="mt-2 text-sm text-muted">Start the scan from Assets and keep tracking the active job from this page.</p>
              </div>
              <button
                type="button"
                onClick={closeScanModal}
                className="rounded-[8px] border border-line bg-shell p-1.5 text-muted transition hover:text-text"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 grid gap-4">
              <div className="rounded-[12px] border border-line bg-shell p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-muted">Branch</p>
                <input
                  value={scanBranch}
                  onChange={(event) => setScanBranch(event.target.value)}
                  className="mt-3 w-full rounded-[10px] border border-line bg-panel2 px-3 py-2 text-sm text-text outline-none placeholder:text-muted/60"
                  placeholder={scanAsset.defaultBranch}
                />
              </div>

              <div className="rounded-[12px] border border-line bg-shell p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-muted">Tool Selection</p>
                    <p className="mt-2 text-sm text-muted">Choose the scanners to run on this repository snapshot.</p>
                  </div>
                  <Badge className="border-accent2/20 bg-accent2/10 text-accent2">{selectedTools.length} selected</Badge>
                </div>
                <div className="mt-4 grid gap-3">
                  {SCAN_TOOLS.map((tool) => {
                    const selected = selectedTools.includes(tool.value);
                    return (
                      <button
                        key={tool.value}
                        type="button"
                        onClick={() => toggleTool(tool.value)}
                        className={`rounded-[12px] border px-4 py-3 text-left transition ${
                          selected
                            ? "border-accent2/40 bg-accent2/10"
                            : "border-line bg-panel hover:bg-panel2"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="font-semibold text-text">{tool.label}</p>
                            <p className="mt-1 text-xs text-muted">{tool.description}</p>
                          </div>
                          <Badge className={selected ? "border-[#1d4b32] bg-[#102419] text-success" : ""}>
                            {selected ? "Enabled" : "Disabled"}
                          </Badge>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <Button variant="secondary" onClick={closeScanModal}>
                Cancel
              </Button>
              <Button onClick={() => void handleStartScan()} disabled={isStartingScan || selectedTools.length === 0}>
                <Play className="mr-2 h-4 w-4" />
                {isStartingScan ? "Queueing..." : "Start Async Scan"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function badgeClassForJobStatus(status: ScanJobStatus) {
  switch (status) {
    case "COMPLETED":
      return "border-[#1d4b32] bg-[#102419] text-success";
    case "FAILED":
      return "border-[#4a2830] bg-[#23151b] text-danger";
    case "RUNNING":
      return "border-[#21415b] bg-[#12202c] text-accent2";
    default:
      return "border-[#514122] bg-[#241d12] text-[#f3c969]";
  }
}
