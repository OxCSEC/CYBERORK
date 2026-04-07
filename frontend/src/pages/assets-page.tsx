import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { assets } from "@/lib/mock-data";

export function AssetsPage() {
  return (
    <Card className="overflow-hidden">
      <div className="flex flex-col gap-4 rounded-[12px] border border-line bg-shell p-6 md:flex-row md:items-center md:justify-between">
        <div>
          <h3 className="text-2xl font-bold text-text sm:text-3xl">Application Inventory</h3>
          <p className="mt-2 text-sm text-muted">Track services, owners, default branches and risk alignment in one operational table.</p>
        </div>
        <Button>Sync GitLab Projects</Button>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <div className="rounded-[12px] border border-line bg-shell p-5">
          <p className="text-sm text-muted">Connected Groups</p>
          <p className="mt-3 text-3xl font-bold text-text">24</p>
        </div>
        <div className="rounded-[12px] border border-line bg-panel2 p-5">
          <p className="text-sm text-muted">Protected Assets</p>
          <p className="mt-3 text-3xl font-bold text-success">81%</p>
        </div>
        <div className="rounded-[12px] border border-line bg-panel2 p-5">
          <p className="text-sm text-muted">Needs Review</p>
          <p className="mt-3 text-3xl font-bold text-danger">07</p>
        </div>
      </div>

      <div className="mt-8 overflow-x-auto rounded-[12px] border border-line">
        <table className="min-w-[760px] divide-y divide-line text-left text-sm">
          <thead className="bg-shell text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Repository</th>
              <th className="px-4 py-3 font-medium">Group</th>
              <th className="px-4 py-3 font-medium">Owner</th>
              <th className="px-4 py-3 font-medium">Default Branch</th>
              <th className="px-4 py-3 font-medium">Risk</th>
              <th className="px-4 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line bg-panel">
            {assets.map((asset) => (
              <tr key={asset.id}>
                <td className="px-4 py-4 font-semibold text-text">{asset.name}</td>
                <td className="px-4 py-4 text-muted">{asset.group}</td>
                <td className="px-4 py-4 text-muted">{asset.owner}</td>
                <td className="px-4 py-4 text-muted">{asset.branch}</td>
                <td className="px-4 py-4">
                  <span className={asset.risk === "High" ? "text-danger" : asset.risk === "Medium" ? "text-warn" : "text-success"}>
                    {asset.risk}
                  </span>
                </td>
                <td className="px-4 py-4">
                  <Badge className={asset.status === "Protected" ? "border-[#1d4b32] bg-[#102419] text-success" : "border-[#4a2830] bg-[#23151b] text-danger"}>
                    {asset.status}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
