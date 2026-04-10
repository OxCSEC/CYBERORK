import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Play, RefreshCw, X } from "lucide-react";
import { useAuth } from "@/components/auth-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Asset,
  ScanJob,
  ScanJobDetail,
  ScanJobStatus,
  ScanTool,
  formatDateTime,
  getAssets,
  getScanJobDetail,
  getScanJobs,
  startScanJob,
} from "@/lib/api";

const SCAN_TOOLS: { value: ScanTool; label: string; description: string }[] = [
  { value: "SEMGREP", label: "Semgrep", description: "Static analysis and code pattern checks" },
  { value: "SYFT", label: "Syft", description: "Generate CycloneDX SBOM from repository contents" },
  { value: "TRIVY", label: "Trivy", description: "Dependency vulnerability scan with cache-backed runtime" },
];

export function ScanPage() {
  const { user } = useAuth();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [jobs, setJobs] = useState<ScanJob[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<number | null>(null);
  const [selectedJob, setSelectedJob] = useState<ScanJobDetail | null>(null);
  const [isJobDetailOpen, setIsJobDetailOpen] = useState(false);
  const [isLoadingAssets, setIsLoadingAssets] = useState(true);
  const [isLoadingJobs, setIsLoadingJobs] = useState(true);
  const [isJobDetailLoading, setIsJobDetailLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [isScanModalOpen, setIsScanModalOpen] = useState(false);
  const [scanAsset, setScanAsset] = useState<Asset | null>(null);
  const [scanBranch, setScanBranch] = useState("");
  const [selectedTools, setSelectedTools] = useState<ScanTool[]>(SCAN_TOOLS.map((tool) => tool.value));
  const [isStartingScan, setIsStartingScan] = useState(false);
  const [isRefreshingJobs, setIsRefreshingJobs] = useState(false);
  const [backgroundJobId, setBackgroundJobId] = useState<number | null>(null);

  async function loadAssets(options?: { silent?: boolean }) {
    const silent = options?.silent ?? false;
    if (!silent) {
      setIsLoadingAssets(true);
    }
    try {
      setAssets(await getAssets());
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Assets could not be loaded.");
    } finally {
      if (!silent) {
        setIsLoadingAssets(false);
      }
    }
  }

  async function loadJobs(options?: { preferredJobId?: number; silent?: boolean; detailJobId?: number }) {
    const silent = options?.silent ?? false;
    const preferredJobId = options?.preferredJobId;
    const detailJobId = options?.detailJobId;
    if (!silent) {
      setIsLoadingJobs(true);
    }
    try {
      const fetchedJobs = await getScanJobs();
      setJobs(fetchedJobs);

      const nextSelectedJobId = preferredJobId ?? selectedJobId ?? null;
      setSelectedJobId(nextSelectedJobId);

      const nextDetailJobId = detailJobId ?? nextSelectedJobId;

      if (nextDetailJobId) {
        await loadJobDetail(nextDetailJobId, { silent });
      } else {
        setSelectedJob(null);
      }

      if (backgroundJobId) {
        const backgroundJob = fetchedJobs.find((job) => job.id === backgroundJobId);
        if (!backgroundJob || (backgroundJob.status !== "PENDING" && backgroundJob.status !== "RUNNING")) {
          setBackgroundJobId(null);
        }
      }
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Scan jobs could not be loaded.");
    } finally {
      if (!silent) {
        setIsLoadingJobs(false);
      }
    }
  }

  async function loadJobDetail(scanJobId: number, options?: { silent?: boolean }) {
    const silent = options?.silent ?? false;
    if (!silent) {
      setIsJobDetailLoading(true);
    }
    try {
      setSelectedJob(await getScanJobDetail(scanJobId));
      setScanError(null);
    } catch (loadError) {
      setScanError(loadError instanceof Error ? loadError.message : "Scan job detail could not be loaded.");
    } finally {
      if (!silent) {
        setIsJobDetailLoading(false);
      }
    }
  }

  useEffect(() => {
    setError(null);
    void Promise.all([loadAssets(), loadJobs()]);
  }, []);

  useEffect(() => {
    if (!backgroundJobId) {
      return;
    }

    const timer = window.setInterval(() => {
      const shouldRefreshSelectedDetail = selectedJobId === backgroundJobId;
      void loadJobs({
        preferredJobId: selectedJobId ?? undefined,
        detailJobId: shouldRefreshSelectedDetail ? backgroundJobId : undefined,
        silent: true,
      });
      void loadAssets({ silent: true });
    }, 5000);

    return () => window.clearInterval(timer);
  }, [backgroundJobId, selectedJobId]);

  useEffect(() => {
    if (!isJobDetailOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsJobDetailOpen(false);
      }
    }

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isJobDetailOpen]);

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
      setIsJobDetailOpen(true);
      setBackgroundJobId(job.id);
      await loadAssets({ silent: true });
      await loadJobs({ preferredJobId: job.id });
    } catch (startError) {
      setScanError(startError instanceof Error ? startError.message : "Scan job could not be started.");
    } finally {
      setIsStartingScan(false);
    }
  }

  async function handleRefresh() {
    setIsRefreshingJobs(true);
    setError(null);
    try {
      await Promise.all([
        loadAssets({ silent: true }),
        loadJobs({
          preferredJobId: selectedJobId ?? undefined,
          detailJobId: selectedJobId ?? undefined,
          silent: true,
        }),
      ]);
    } finally {
      setIsRefreshingJobs(false);
    }
  }

  function handleOpenJobDetail(jobId: number) {
    setSelectedJobId(jobId);
    setIsJobDetailOpen(true);
    void loadJobDetail(jobId);
  }

  const selectedJobProgressPercentage = !selectedJob || selectedJob.progress.totalTools === 0
    ? 0
    : Math.round(
      ((selectedJob.progress.completedTools + selectedJob.progress.failedTools) / selectedJob.progress.totalTools) * 100,
    );

  const runnableAssets = assets.length;
  const runningJobs = jobs.filter((job) => job.status === "RUNNING" || job.status === "PENDING").length;
  const completedToday = jobs.filter((job) => job.finishedAt && new Date(job.finishedAt).toDateString() === new Date().toDateString()).length;

  return (
    <div className="flex min-h-[calc(100dvh-2rem)] w-full min-w-0 flex-col space-y-6">
      <Card>
        <p className="text-sm uppercase tracking-[0.3em] text-accent2">Scan Operations</p>
        <h3 className="mt-3 text-2xl font-bold text-text sm:text-3xl">Scan Control Center</h3>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-muted">
          Select a repository, choose the scanning tools, monitor the queue, and inspect job details from a single operations view.
        </p>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <p className="text-sm text-muted">Runnable Assets</p>
          <p className="mt-3 text-3xl font-bold text-text">{runnableAssets}</p>
        </Card>
        <Card>
          <p className="text-sm text-muted">Active Jobs</p>
          <p className="mt-3 text-3xl font-bold text-accent2">{runningJobs}</p>
        </Card>
        <Card>
          <p className="text-sm text-muted">Completed Today</p>
          <p className="mt-3 text-3xl font-bold text-success">{completedToday}</p>
        </Card>
      </div>

      {error ? <div className="rounded-[12px] border border-[#4a2830] bg-[#23151b] px-4 py-3 text-sm text-danger">{error}</div> : null}
      {scanError ? <div className="rounded-[12px] border border-[#514122] bg-[#241d12] px-4 py-3 text-sm text-[#f3c969]">{scanError}</div> : null}

      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <Card className="min-w-0 overflow-hidden">
          <div className="flex items-center justify-between gap-4 border-b border-line pb-5">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-accent2">Launch Queue</p>
              <h3 className="mt-1 text-xl font-bold text-text">Target repositories</h3>
            </div>
            <Badge className="border-accent2/20 bg-accent2/10 text-accent2">{assets.length} assets</Badge>
          </div>

          <div className="mt-5 space-y-3">
            {isLoadingAssets ? (
              <div className="rounded-[12px] border border-line bg-shell px-4 py-5 text-sm text-muted">
                Scan targets are loading...
              </div>
            ) : assets.length === 0 ? (
              <div className="rounded-[12px] border border-line bg-shell px-4 py-5 text-sm text-muted">
                No assets available. Sync repositories from the Assets page first.
              </div>
            ) : (
              assets.map((asset) => (
                <div key={asset.id} className="rounded-[14px] border border-line bg-shell px-4 py-4">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-text">{asset.name}</p>
                        <Badge className={asset.lastScannedAt ? "border-[#1d4b32] bg-[#102419] text-success" : "border-[#4a2830] bg-[#23151b] text-danger"}>
                          {asset.lastScannedAt ? "Scanned" : "Pending"}
                        </Badge>
                      </div>
                      <p className="mt-2 break-all text-xs text-muted">{asset.pathWithNamespace || asset.repositoryUrl}</p>
                      <div className="mt-3 flex flex-wrap gap-3 text-xs text-muted">
                        <span>Namespace: {asset.namespace}</span>
                        <span>Branch: {asset.defaultBranch}</span>
                        <span>Last Scan: {formatDateTime(asset.lastScannedAt)}</span>
                      </div>
                    </div>
                    <Button variant="secondary" className="gap-2" onClick={() => openScanModal(asset)}>
                      <Play className="h-4 w-4" />
                      Start Scan
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="min-w-0 overflow-hidden p-0">
          <div className="flex items-center justify-between border-b border-line px-6 py-5">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-accent2">Execution History</p>
              <h3 className="mt-1 text-xl font-bold text-text">Recent scan jobs</h3>
            </div>
            <Button variant="secondary" className="gap-2" onClick={() => void handleRefresh()} disabled={isRefreshingJobs}>
              <RefreshCw className="h-4 w-4" />
              {isRefreshingJobs ? "Refreshing..." : "Refresh"}
            </Button>
          </div>

          <div className="min-h-[680px] divide-y divide-line">
            {isLoadingJobs ? (
              <ScanJobsSkeleton />
            ) : jobs.length === 0 ? (
              <div className="px-6 py-8 text-sm text-muted">No scan jobs yet. Launch a scan from the repository list.</div>
            ) : (
              jobs.slice(0, 8).map((job) => (
                <button
                  key={job.id}
                  type="button"
                  onClick={() => handleOpenJobDetail(job.id)}
                  className={`flex w-full flex-col gap-3 px-6 py-5 text-left transition hover:bg-shell/70 ${
                    selectedJobId === job.id ? "bg-shell/90" : ""
                  }`}
                >
                  <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate font-semibold text-text">{job.assetName}</p>
                        <Badge className={badgeClassForJobStatus(job.status)}>{job.status}</Badge>
                      </div>
                      <p className="mt-1 break-all text-xs text-muted">Job #{job.id} on `{job.branch}`</p>
                    </div>
                    <div className="text-xs text-muted">
                      <div>Started {formatDateTime(job.startedAt)}</div>
                      <div>Finished {formatDateTime(job.finishedAt)}</div>
                      <div>By {job.requestedBy || "anonymous"}</div>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {job.tools.map((tool) => (
                      <Badge key={tool} className="border-accent2/20 bg-accent2/10 text-accent2">
                        {tool}
                      </Badge>
                    ))}
                  </div>
                  <p className="text-sm text-muted">{job.summary || "No summary yet."}</p>
                </button>
              ))
            )}
          </div>
        </Card>
      </div>

      <JobDetailDrawer
        isOpen={isJobDetailOpen}
        selectedJob={selectedJob}
        selectedJobProgressPercentage={selectedJobProgressPercentage}
        isJobDetailLoading={isJobDetailLoading}
        onClose={() => setIsJobDetailOpen(false)}
      />

      {isScanModalOpen && scanAsset ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={closeScanModal} />
          <div className="relative z-10 w-full max-w-2xl rounded-[14px] border border-line bg-panel/95 p-6 shadow-panel backdrop-blur">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-accent2">Manual Scan</p>
                <h3 className="mt-1 text-xl font-bold text-text">{scanAsset.name}</h3>
                <p className="mt-2 text-sm text-muted">Start an asynchronous scan job and follow progress from the queue on the right.</p>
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
                    <p className="mt-2 text-sm text-muted">Choose one or more scanners for this repository snapshot.</p>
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

function badgeClassForResultStatus(status: "PENDING" | "RUNNING" | "COMPLETED" | "FAILED") {
  return badgeClassForJobStatus(status);
}

function badgeClassForNormalization(status: "PENDING" | "COMPLETED" | "FAILED") {
  switch (status) {
    case "COMPLETED":
      return "border-[#1d4b32] bg-[#102419] text-success";
    case "FAILED":
      return "border-[#4a2830] bg-[#23151b] text-danger";
    default:
      return "border-[#514122] bg-[#241d12] text-[#f3c969]";
  }
}

function badgeClassForSeverity(severity: string) {
  switch (severity.toUpperCase()) {
    case "CRITICAL":
    case "HIGH":
      return "border-[#4a2830] bg-[#23151b] text-danger";
    case "MEDIUM":
      return "border-[#514122] bg-[#241d12] text-[#f3c969]";
    default:
      return "border-[#21415b] bg-[#12202c] text-accent2";
  }
}

function ScanJobsSkeleton() {
  return (
    <div className="px-6 py-5">
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="rounded-[12px] border border-line/80 bg-shell/60 px-5 py-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-3">
                  <SkeletonBlock className="h-4 w-40 max-w-full" />
                  <SkeletonBlock className="h-6 w-20 rounded-full" />
                </div>
                <SkeletonBlock className="mt-3 h-3 w-52 max-w-full" />
              </div>
              <div className="space-y-2">
                <SkeletonBlock className="h-3 w-28" />
                <SkeletonBlock className="h-3 w-28" />
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <SkeletonBlock className="h-6 w-16 rounded-full" />
              <SkeletonBlock className="h-6 w-20 rounded-full" />
              <SkeletonBlock className="h-6 w-16 rounded-full" />
            </div>
            <SkeletonBlock className="mt-4 h-3 w-full" />
            <SkeletonBlock className="mt-2 h-3 w-3/4" />
          </div>
        ))}
      </div>
    </div>
  );
}

function JobDetailSkeleton() {
  return (
    <div className="space-y-5">
      <div className="rounded-[12px] border border-line bg-shell p-4">
        <div className="flex items-center justify-between text-sm">
          <SkeletonBlock className="h-4 w-16" />
          <SkeletonBlock className="h-4 w-10" />
        </div>
        <SkeletonBlock className="mt-3 h-2 w-full rounded-full" />
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <SkeletonBlock className="h-4 w-full" />
          <SkeletonBlock className="h-4 w-full" />
          <SkeletonBlock className="h-4 w-full" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-[12px] border border-line bg-shell p-4">
          <SkeletonBlock className="h-3 w-16" />
          <SkeletonBlock className="mt-3 h-4 w-3/4" />
          <SkeletonBlock className="mt-4 h-3 w-14" />
          <SkeletonBlock className="mt-2 h-4 w-full" />
        </div>
        <div className="rounded-[12px] border border-line bg-shell p-4">
          <SkeletonBlock className="h-3 w-24" />
          <div className="mt-3 space-y-2">
            <SkeletonBlock className="h-4 w-24" />
            <SkeletonBlock className="h-4 w-24" />
            <SkeletonBlock className="h-4 w-24" />
            <SkeletonBlock className="h-4 w-24" />
          </div>
        </div>
      </div>

      <div className="rounded-[12px] border border-line bg-shell p-4">
        <SkeletonBlock className="h-3 w-28" />
        <div className="mt-4 space-y-3">
          {Array.from({ length: 2 }).map((_, index) => (
            <div key={index} className="rounded-[12px] border border-line bg-panel px-4 py-3">
              <div className="flex flex-wrap gap-2">
                <SkeletonBlock className="h-6 w-16 rounded-full" />
                <SkeletonBlock className="h-6 w-20 rounded-full" />
                <SkeletonBlock className="h-6 w-28 rounded-full" />
              </div>
              <SkeletonBlock className="mt-4 h-4 w-full" />
              <SkeletonBlock className="mt-2 h-4 w-4/5" />
              <div className="mt-4 space-y-2">
                <SkeletonBlock className="h-3 w-32" />
                <SkeletonBlock className="h-3 w-40" />
                <SkeletonBlock className="h-3 w-36" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-[12px] border border-line bg-shell p-4">
          <SkeletonBlock className="h-3 w-16" />
          <div className="mt-4 space-y-3">
            {Array.from({ length: 2 }).map((_, index) => (
              <div key={index} className="rounded-[12px] border border-line bg-panel px-4 py-3">
                <div className="flex gap-2">
                  <SkeletonBlock className="h-6 w-16 rounded-full" />
                  <SkeletonBlock className="h-6 w-16 rounded-full" />
                </div>
                <SkeletonBlock className="mt-3 h-4 w-full" />
                <SkeletonBlock className="mt-2 h-3 w-3/4" />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[12px] border border-line bg-shell p-4">
          <SkeletonBlock className="h-3 w-16" />
          <div className="mt-4 space-y-3">
            {Array.from({ length: 2 }).map((_, index) => (
              <div key={index} className="rounded-[12px] border border-line bg-panel px-4 py-3">
                <div className="flex gap-2">
                  <SkeletonBlock className="h-6 w-16 rounded-full" />
                  <SkeletonBlock className="h-4 w-24" />
                </div>
                <SkeletonBlock className="mt-3 h-3 w-full" />
                <SkeletonBlock className="mt-2 h-3 w-2/3" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function SkeletonBlock({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded-[8px] bg-panel2/80 ${className ?? ""}`} aria-hidden="true" />;
}

type JobDetailPanelProps = {
  selectedJob: ScanJobDetail | null;
  selectedJobProgressPercentage: number;
  isJobDetailLoading: boolean;
  onClose: () => void;
};

type JobDetailDrawerProps = JobDetailPanelProps & {
  isOpen: boolean;
};

function JobDetailDrawer({
  isOpen,
  selectedJob,
  selectedJobProgressPercentage,
  isJobDetailLoading,
  onClose,
}: JobDetailDrawerProps) {
  const drawerScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    drawerScrollRef.current?.scrollTo({ top: 0, behavior: "auto" });
  }, [isOpen, selectedJob?.id]);

  if (typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div
      className={`fixed inset-0 z-[70] transition ${isOpen ? "pointer-events-auto" : "pointer-events-none"}`}
      aria-hidden={!isOpen}
    >
      <div
        className={`absolute inset-0 bg-black/55 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0"
        }`}
        onClick={onClose}
      />
      <div
        className={`absolute inset-y-0 right-0 pl-6 sm:pl-10 ${
          isOpen ? "translate-x-0 opacity-100" : "translate-x-8 opacity-0"
        }`}
        style={{ transition: "transform 320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease-out" }}
        role="dialog"
        aria-modal="true"
        aria-label="Scan job details"
      >
        <div
          ref={drawerScrollRef}
          className="ml-auto h-full w-full max-w-[920px] overflow-y-auto rounded-l-[28px] border-l border-line bg-panel/95 px-4 py-5 shadow-[0_24px_80px_rgba(0,0,0,0.42)] backdrop-blur md:px-6 md:py-6"
        >
          <JobDetailPanel
            selectedJob={selectedJob}
            selectedJobProgressPercentage={selectedJobProgressPercentage}
            isJobDetailLoading={isJobDetailLoading}
            onClose={onClose}
          />
        </div>
      </div>
    </div>,
    document.body,
  );
}

function JobDetailPanel({
  selectedJob,
  selectedJobProgressPercentage,
  isJobDetailLoading,
  onClose,
}: JobDetailPanelProps) {
  return (
    <Card className="min-h-full min-w-0 overflow-hidden border-white/5 bg-shell/70">
      <div className="sticky top-0 z-10 -mx-6 -mt-6 flex items-start justify-between gap-4 border-b border-line bg-panel/95 px-6 py-5 backdrop-blur">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-[0.2em] text-accent2">Job Detail</p>
          <h3 className="mt-1 break-words text-xl font-bold text-text">
            {selectedJob ? `${selectedJob.assetName} • Job #${selectedJob.id}` : "Select a scan job"}
          </h3>
        </div>
        <div className="ml-4 flex shrink-0 items-center gap-2">
          {isJobDetailLoading && selectedJob ? <span className="text-xs text-muted">Refreshing...</span> : null}
          {selectedJob ? <Badge className={badgeClassForJobStatus(selectedJob.status)}>{selectedJob.status}</Badge> : null}
          <button
            type="button"
            onClick={onClose}
            className="rounded-[8px] border border-line bg-shell p-1.5 text-muted transition hover:text-text"
            aria-label="Close job detail"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {!selectedJob && isJobDetailLoading ? (
        <div className="mt-8 min-h-[560px]">
          <JobDetailSkeleton />
        </div>
      ) : !selectedJob ? (
        <div className="mt-8 min-h-[560px] rounded-[16px] border border-dashed border-line px-5 py-10 text-sm text-muted">
          Choose a job from the list to inspect results, findings and generated artifacts.
        </div>
      ) : (
        <div className="mt-8 min-h-[560px] space-y-6">
          <div className="rounded-[16px] border border-line bg-shell px-5 py-5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted">Progress</span>
              <span className="font-semibold text-text">{selectedJobProgressPercentage}%</span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-panel2">
              <div
                className="h-full rounded-full bg-accent transition-all"
                style={{ width: `${selectedJobProgressPercentage}%` }}
              />
            </div>
            <div className="mt-3 grid gap-3 text-xs text-muted sm:grid-cols-3">
              <div>Pending: {selectedJob.progress.pendingTools}</div>
              <div>Running: {selectedJob.progress.runningTools}</div>
              <div>Completed/Failed: {selectedJob.progress.completedTools}/{selectedJob.progress.failedTools}</div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="min-w-0 rounded-[16px] border border-line bg-shell px-5 py-5">
              <p className="text-xs uppercase tracking-[0.2em] text-muted">Branch</p>
              <p className="mt-2 break-all text-sm font-semibold text-text">{selectedJob.branch}</p>
              <p className="mt-3 text-xs text-muted">Commit</p>
              <p className="mt-1 break-all text-xs text-text">{selectedJob.commitSha || "Pending workspace checkout"}</p>
              <p className="mt-3 text-xs text-muted">Requested By</p>
              <p className="mt-1 break-all text-xs text-text">{selectedJob.requestedBy || "anonymous"}</p>
            </div>
            <div className="min-w-0 rounded-[16px] border border-line bg-shell px-5 py-5">
              <p className="text-xs uppercase tracking-[0.2em] text-muted">Output Summary</p>
              <div className="mt-2 grid gap-2 text-sm text-text">
                <div>Results: {selectedJob.results.length}</div>
                <div>Findings: {selectedJob.findings.length}</div>
                <div>SBOM docs: {selectedJob.sbomDocuments.length}</div>
                <div>Artifacts: {selectedJob.artifacts.length}</div>
              </div>
            </div>
          </div>

          <div className="rounded-[16px] border border-line bg-shell px-5 py-5">
            <p className="text-xs uppercase tracking-[0.2em] text-muted">Scanner Results</p>
            <div className="mt-5 space-y-3">
              {selectedJob.results.length === 0 ? (
                <p className="text-sm text-muted">No tool results persisted yet.</p>
              ) : (
                selectedJob.results.map((result) => (
                  <div key={result.id} className="min-w-0 rounded-[14px] border border-line bg-panel px-4 py-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge className="border-accent2/20 bg-accent2/10 text-accent2">{result.tool}</Badge>
                      <Badge className={badgeClassForResultStatus(result.status)}>{result.status}</Badge>
                      <Badge className={badgeClassForNormalization(result.normalizationStatus)}>
                        Normalization {result.normalizationStatus}
                      </Badge>
                    </div>
                    <p className="mt-3 text-sm text-text">{result.summary || "No result summary yet."}</p>
                    <div className="mt-3 grid gap-2 text-xs text-muted">
                      <div>Findings count: {result.findingsCount ?? 0}</div>
                      <div>Image: {result.scannerImage || "n/a"}</div>
                      <div>Version: {result.scannerVersion || "n/a"}</div>
                      <div>Artifact: {result.artifactPath || "n/a"}</div>
                      {result.normalizationError ? <div className="text-danger">Normalization error: {result.normalizationError}</div> : null}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="min-w-0 rounded-[16px] border border-line bg-shell px-5 py-5">
              <p className="text-xs uppercase tracking-[0.2em] text-muted">Findings</p>
              <div className="mt-5 space-y-3">
                {selectedJob.findings.length === 0 ? (
                  <p className="text-sm text-muted">No findings recorded for this job.</p>
                ) : (
                  selectedJob.findings.slice(0, 6).map((finding) => (
                    <div key={finding.id} className="min-w-0 rounded-[14px] border border-line bg-panel px-4 py-4">
                      <div className="flex items-center gap-2">
                        <Badge className={badgeClassForSeverity(finding.severity)}>{finding.severity}</Badge>
                        <Badge>{finding.scanner}</Badge>
                      </div>
                      <p className="mt-2 break-words text-sm font-semibold text-text">{finding.title || finding.ruleId || "Unnamed finding"}</p>
                      <p className="mt-1 break-all text-xs text-muted">{finding.filePath || finding.packageName || "Path unavailable"}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="min-w-0 rounded-[16px] border border-line bg-shell px-5 py-5">
              <p className="text-xs uppercase tracking-[0.2em] text-muted">Artifacts</p>
              <div className="mt-5 space-y-3">
                {selectedJob.artifacts.length === 0 ? (
                  <p className="text-sm text-muted">No artifacts generated yet.</p>
                ) : (
                  selectedJob.artifacts.map((artifact) => (
                    <div key={artifact.scanResultId} className="rounded-[14px] border border-line bg-panel px-4 py-4">
                      <div className="flex items-center gap-2">
                        <Badge className="border-accent2/20 bg-accent2/10 text-accent2">{artifact.tool}</Badge>
                        <span className="text-xs text-muted">{artifact.reportFormat || "unknown format"}</span>
                      </div>
                      <p className="mt-2 break-all text-xs text-text">{artifact.artifactPath}</p>
                      <p className="mt-2 text-xs text-muted">
                        {artifact.scannerImage || "n/a"} {artifact.scannerVersion ? `:${artifact.scannerVersion}` : ""}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
