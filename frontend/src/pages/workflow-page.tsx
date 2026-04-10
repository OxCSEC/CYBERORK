import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { workflowStages } from "@/lib/mock-data";

export function WorkflowPage() {
  return (
    <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
      <Card>
        <h3 className="text-2xl font-bold text-text sm:text-3xl">Workflow Orchestration</h3>
        <p className="mt-3 text-sm leading-7 text-muted">
          Define intake, correlation and remediation flow as a structured security operation rather than a loose scan runner.
        </p>

        <div className="mt-8 space-y-4">
          {workflowStages.map((stage, index) => (
            <div key={stage.name} className="rounded-[12px] border border-line bg-shell p-4">
              <p className="text-xs uppercase tracking-[0.3em] text-muted">Step {index + 1}</p>
              <p className="mt-2 text-lg font-semibold text-text">{stage.name}</p>
              <p className="mt-2 text-sm text-muted">{stage.detail}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="rounded-[12px] border border-line bg-shell p-6">
          <p className="text-sm uppercase tracking-[0.3em] text-accent2">Launch Control</p>
          <h3 className="mt-3 text-2xl font-bold text-text sm:text-3xl">Quick Launch</h3>
          <p className="mt-3 text-sm text-muted">Verify target, image and execution strategy before you trigger a workflow against an application.</p>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-[12px] border border-line bg-shell p-4">
            <p className="text-sm text-muted">Selected Scanner</p>
            <p className="mt-2 text-lg font-semibold text-text">Semgrep</p>
          </div>
          <div className="rounded-[12px] border border-line bg-shell p-4">
            <p className="text-sm text-muted">Execution Mode</p>
            <p className="mt-2 text-lg font-semibold text-text">Docker Runtime</p>
          </div>
        </div>

        <div className="mt-8 rounded-[12px] border border-dashed border-[#2f4d74] bg-[#102033] p-5 text-sm text-muted">
          A new scan is started by sending the selected asset, image, and arguments to the `POST /api/workflows/scans` endpoint.
        </div>

        <Button className="mt-8 w-full sm:w-auto">Start Sample Scan</Button>
      </Card>
    </div>
  );
}
