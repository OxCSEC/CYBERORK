ALTER TABLE scan_results
    ADD COLUMN artifact_path VARCHAR(1024);

UPDATE scan_results
SET artifact_path = report_path
WHERE artifact_path IS NULL
  AND report_path IS NOT NULL;
