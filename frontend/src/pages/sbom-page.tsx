import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { SbomDocument, getSbomDocuments } from "@/lib/api";

export function SbomPage() {
  const [documents, setDocuments] = useState<SbomDocument[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadSbom() {
      setIsLoading(true);
      setError(null);
      try {
        setDocuments(await getSbomDocuments());
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "SBOM documents could not be loaded.");
      } finally {
        setIsLoading(false);
      }
    }

    void loadSbom();
  }, []);

  const totalComponents = documents.reduce((sum, document) => sum + document.componentCount, 0);
  const coveredAssets = new Set(documents.map((document) => document.assetId)).size;

  return (
    <div className="flex min-h-[calc(100dvh-2rem)] w-full min-w-0 flex-col space-y-6">
      <Card>
        <p className="text-sm uppercase tracking-[0.3em] text-accent2">Software Inventory</p>
        <h3 className="mt-3 text-2xl font-bold text-text sm:text-3xl">SBOM Management</h3>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-muted">
          Yazılım bileşen envanterlerini görüntüleyebilir, format bazında izleyebilir ve hangi asset için hangi SBOM çıktısının üretildiğini
          takip edebilirsin.
        </p>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <p className="text-sm text-muted">Documents</p>
          <p className="mt-3 text-3xl font-bold text-text">{documents.length}</p>
        </Card>
        <Card>
          <p className="text-sm text-muted">Covered Assets</p>
          <p className="mt-3 text-3xl font-bold text-success">{coveredAssets}</p>
        </Card>
        <Card>
          <p className="text-sm text-muted">Tracked Components</p>
          <p className="mt-3 text-3xl font-bold text-accent2">{totalComponents}</p>
        </Card>
      </div>

      <Card className="flex w-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-lg font-semibold text-text">SBOM Registry</p>
            <p className="mt-2 text-sm text-muted">Asset bazında SBOM formatı, bileşen sayısı ve üretim durumu listelenir.</p>
          </div>
          <div className="text-sm text-muted">{documents.length} entries</div>
        </div>

        {error ? <div className="mt-6 rounded-[12px] border border-[#4a2830] bg-[#23151b] px-4 py-3 text-sm text-danger">{error}</div> : null}

        <div className="mt-6 min-h-0 w-full min-w-0 flex-1 overflow-auto rounded-[12px] border border-line">
          <table className="w-full min-w-[760px] divide-y divide-line text-left text-sm">
            <thead className="bg-shell text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Asset</th>
                <th className="px-4 py-3 font-medium">Format</th>
                <th className="px-4 py-3 font-medium">Components</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line bg-panel">
              {isLoading ? (
                <tr>
                  <td className="px-4 py-6 text-muted" colSpan={4}>
                    SBOM registry is loading...
                  </td>
                </tr>
              ) : documents.length === 0 ? (
                <tr>
                  <td className="px-4 py-6 text-muted" colSpan={4}>
                    No SBOM documents found yet. Run a Syft scan to populate this view.
                  </td>
                </tr>
              ) : (
                documents.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-4 font-semibold text-text">{item.assetName}</td>
                    <td className="px-4 py-4 text-muted">{item.format}</td>
                    <td className="px-4 py-4 text-muted">{item.componentCount}</td>
                    <td className="px-4 py-4">
                      <span className="text-success">{item.artifactPath ? "Ready" : "Recorded"}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
