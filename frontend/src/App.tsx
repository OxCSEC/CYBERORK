import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "@/components/layout/app-shell";
import { AssetsPage } from "@/pages/assets-page";
import { DashboardPage } from "@/pages/dashboard-page";
import { IntegrationPage } from "@/pages/integration-page";
import { SettingsPage } from "@/pages/settings-page";
import { WorkflowPage } from "@/pages/workflow-page";

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/assets" element={<AssetsPage />} />
        <Route path="/workflow" element={<WorkflowPage />} />
        <Route path="/integration" element={<IntegrationPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>
    </Routes>
  );
}
