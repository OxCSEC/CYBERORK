import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "@/components/layout/app-shell";
import { AssetsPage } from "@/pages/assets-page";
import { DashboardPage } from "@/pages/dashboard-page";
import { IntegrationPage } from "@/pages/integration-page";
import { SettingsPage } from "@/pages/settings-page";
import { SbomPage } from "@/pages/sbom-page";
import { ScanPage } from "@/pages/scan-page";
import { UsersPage } from "@/pages/users-page";
import { VulnerabilityPage } from "@/pages/vulnerability-page";
import { WorkflowPage } from "@/pages/workflow-page";
import { LoginPage } from "@/pages/login-page";
import { useAuth } from "@/components/auth-context";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-slate-700 border-t-cyan-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/assets" element={<AssetsPage />} />
        <Route path="/vulnerability" element={<VulnerabilityPage />} />
        <Route path="/sbom" element={<SbomPage />} />
        <Route path="/scan" element={<ScanPage />} />
        <Route path="/workflow" element={<WorkflowPage />} />
        <Route path="/integration" element={<IntegrationPage />} />
        <Route path="/users" element={<UsersPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
