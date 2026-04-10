ALTER TABLE scan_results
    DROP CONSTRAINT IF EXISTS scan_results_tool_check;

ALTER TABLE scan_results
    ADD CONSTRAINT scan_results_tool_check
    CHECK (tool IN ('SEMGREP', 'SYFT', 'TRIVY', 'ZAP'));
