export const dashboardStats = [
  { title: "Application Inventory", value: "128", change: "+14 onboarded this week" },
  { title: "Exposed Services", value: "36", change: "7 internet-facing assets" },
  { title: "Critical Paths", value: "11", change: "3 require immediate remediation" },
  { title: "Coverage", value: "91%", change: "SAST, DAST and SCA correlated" },
];

export const assets = [
  { id: 1, name: "payments-service", group: "platform/backend", branch: "main", status: "Protected", owner: "Core AppSec", risk: "Low" },
  { id: 2, name: "customer-portal", group: "platform/frontend", branch: "develop", status: "Attention", owner: "Frontend Guild", risk: "High" },
  { id: 3, name: "gateway-api", group: "platform/gateway", branch: "main", status: "Protected", owner: "Platform Team", risk: "Medium" },
];

export const workflowStages = [
  { name: "Repository Intake", detail: "GitLab projects, branches and ownership metadata are synchronized into the asset inventory." },
  { name: "Static Analysis", detail: "Semgrep executes policy packs and returns developer-facing issues for source code patterns." },
  { name: "Dependency Analysis", detail: "Trivy reviews manifests and lockfiles to surface package vulnerabilities and license drift." },
  { name: "Dynamic Validation", detail: "OWASP ZAP can be attached to approved environments for scheduled or on-demand validation." },
];

export const postureHighlights = [
  "Dependency graphs and exposed APIs are mapped into one operational topology.",
  "Business context is attached to findings so teams work by risk, not volume.",
  "Exception workflows stay visible across release trains and service owners.",
];

export const activityFeed = [
  { label: "Semgrep baseline updated", time: "8 min ago" },
  { label: "GitLab sync completed for platform group", time: "22 min ago" },
  { label: "Trivy scan queued for gateway-api", time: "41 min ago" },
];

export const riskBoard = [
  { label: "Reachable vulnerabilities", value: "12", tone: "danger" },
  { label: "Misconfigurations in production", value: "08", tone: "warn" },
  { label: "Protected applications", value: "109", tone: "success" },
];

export const serviceHealth = [
  { name: "Frontend Gateway", status: "Healthy", detail: "Nginx edge responding", tone: "success" },
  { name: "Backend API", status: "Healthy", detail: "Spring Boot ready", tone: "success" },
  { name: "PostgreSQL", status: "Healthy", detail: "Connection pool active", tone: "success" },
  { name: "Scanner Runtime", status: "Degraded", detail: "2 queued container jobs", tone: "warn" },
];
