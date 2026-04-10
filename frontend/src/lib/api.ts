const API_BASE_URL = "/api";

async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed with status ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export type GitLabConnection = {
  id: number;
  name: string;
  baseUrl: string;
  groupPath: string | null;
  enabled: boolean;
  lastSyncAt: string | null;
  lastSyncStatus: string | null;
  lastSyncMessage: string | null;
  maskedToken: string;
};

export type GitLabConnectionRequest = {
  name: string;
  baseUrl: string;
  token: string;
  groupPath?: string;
  enabled?: boolean;
};

export type GitLabConnectionTestResponse = {
  success: boolean;
  projectCount: number;
  message: string;
};

export type DashboardSummary = {
  totalAssets: number;
  totalScans: number;
  runningScans: number;
  failedScans: number;
};

export type Asset = {
  id: number;
  gitLabConnectionId: number | null;
  externalId: number;
  name: string;
  namespace: string;
  pathWithNamespace: string | null;
  repositoryUrl: string;
  sshUrl: string | null;
  defaultBranch: string;
  visibility: string | null;
  archived: boolean;
  lastCommitSha: string | null;
  type: string;
  lastSyncedAt: string | null;
  lastScannedAt: string | null;
};

export type Finding = {
  id: number;
  assetId: number | null;
  assetName: string | null;
  scanner: "SEMGREP" | "SYFT" | "TRIVY" | "ZAP";
  category: string | null;
  ruleId: string | null;
  severity: string;
  title: string | null;
  filePath: string | null;
  lineStart: number | null;
  packageName: string | null;
  packageVersion: string | null;
  cve: string | null;
  status: string;
};

export type SbomDocument = {
  id: number;
  assetId: number;
  assetName: string;
  format: string;
  artifactPath: string | null;
  componentCount: number;
};

export type ScanTool = "SEMGREP" | "SYFT" | "TRIVY" | "ZAP";

export type ScanJobStatus = "PENDING" | "RUNNING" | "COMPLETED" | "FAILED";

export type ScanStatus = "PENDING" | "RUNNING" | "COMPLETED" | "FAILED";

export type NormalizationStatus = "PENDING" | "COMPLETED" | "FAILED";

export type ScanJob = {
  id: number;
  assetId: number;
  assetName: string;
  branch: string;
  commitSha: string | null;
  tools: ScanTool[];
  status: ScanJobStatus;
  summary: string | null;
  requestedBy: string | null;
  startedAt: string;
  finishedAt: string | null;
};

export type ScanJobProgress = {
  totalTools: number;
  pendingTools: number;
  runningTools: number;
  completedTools: number;
  failedTools: number;
};

export type ScanResult = {
  id: number;
  scanJobId: number | null;
  assetId: number;
  tool: ScanTool;
  status: ScanStatus;
  findingsCount: number | null;
  summary: string | null;
  artifactPath: string | null;
  reportFormat: string | null;
  scannerImage: string | null;
  scannerVersion: string | null;
  normalizationStatus: NormalizationStatus;
  normalizationError: string | null;
  startedAt: string;
  finishedAt: string | null;
};

export type ScanJobArtifact = {
  scanResultId: number;
  tool: ScanTool;
  artifactPath: string;
  reportFormat: string | null;
  scannerImage: string | null;
  scannerVersion: string | null;
};

export type ScanJobDetail = {
  id: number;
  assetId: number;
  assetName: string;
  branch: string;
  commitSha: string | null;
  tools: ScanTool[];
  status: ScanJobStatus;
  summary: string | null;
  requestedBy: string | null;
  progress: ScanJobProgress;
  results: ScanResult[];
  findings: Finding[];
  sbomDocuments: SbomDocument[];
  artifacts: ScanJobArtifact[];
  startedAt: string;
  finishedAt: string | null;
};

export type StartScanJobRequest = {
  assetId: number;
  branch?: string;
  tools: ScanTool[];
  requestedByUserId?: string;
};

export async function getGitLabConnections() {
  return apiRequest<GitLabConnection[]>("/integrations/gitlab");
}

export async function testGitLabConnection(payload: GitLabConnectionRequest) {
  return apiRequest<GitLabConnectionTestResponse>("/integrations/gitlab/test", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function createGitLabConnection(payload: GitLabConnectionRequest) {
  return apiRequest<GitLabConnection>("/integrations/gitlab", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getDashboardSummary() {
  return apiRequest<DashboardSummary>("/dashboard/summary");
}

export async function getAssets() {
  return apiRequest<Asset[]>("/assets");
}

export async function syncAssets() {
  return apiRequest<Asset[]>("/assets/sync", {
    method: "POST",
  });
}

export async function getFindings(assetId?: number) {
  const query = assetId ? `?assetId=${assetId}` : "";
  return apiRequest<Finding[]>(`/findings${query}`);
}

export async function getSbomDocuments(assetId?: number) {
  const query = assetId ? `?assetId=${assetId}` : "";
  return apiRequest<SbomDocument[]>(`/sbom${query}`);
}

export async function getScanJobs() {
  return apiRequest<ScanJob[]>("/scan-jobs");
}

export async function getScanJobDetail(scanJobId: number) {
  return apiRequest<ScanJobDetail>(`/scan-jobs/${scanJobId}`);
}

export async function startScanJob(payload: StartScanJobRequest) {
  return apiRequest<ScanJob>("/scan-jobs", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function formatDateTime(value: string | null | undefined) {
  if (!value) {
    return "Never";
  }

  return new Intl.DateTimeFormat("tr-TR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}
