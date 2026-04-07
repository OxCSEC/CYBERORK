import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function SettingsPage() {
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <Card>
        <h3 className="text-2xl font-bold text-text sm:text-3xl">GitLab Settings</h3>
        <div className="mt-6 space-y-4">
          <div className="rounded-[12px] border border-line bg-shell p-4">
            <p className="text-sm text-muted">Base URL</p>
            <p className="mt-2 font-semibold text-text">https://gitlab.example.com/api/v4</p>
          </div>
          <div className="rounded-[12px] border border-line bg-shell p-4">
            <p className="text-sm text-muted">Access Token</p>
            <p className="mt-2 font-semibold text-text">Configured via environment variable</p>
          </div>
        </div>
      </Card>

      <Card>
        <h3 className="text-2xl font-bold text-text sm:text-3xl">Scanner Runtime</h3>
        <div className="mt-6 space-y-4">
          <div className="rounded-[12px] border border-line bg-shell p-4">
            <p className="text-sm text-muted">Docker Host</p>
            <p className="mt-2 font-semibold text-text">unix:///var/run/docker.sock</p>
          </div>
          <div className="rounded-[12px] border border-line bg-shell p-4">
            <p className="text-sm text-muted">Workspace Root</p>
            <p className="mt-2 font-semibold text-text">/tmp/cyberork/workspaces</p>
          </div>
        </div>

        <Button className="mt-8 w-full sm:w-auto" variant="secondary">
          Save Configuration
        </Button>
      </Card>
    </div>
  );
}
