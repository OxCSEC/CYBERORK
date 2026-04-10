-- V4__ensure_findings_table.sql
-- Flyway oncesi olusmus ortamlarda eksik kalan findings tablosunu emniyetli sekilde ekler

CREATE TABLE IF NOT EXISTS findings (
    id             BIGSERIAL PRIMARY KEY,
    scan_result_id BIGINT       NOT NULL REFERENCES scan_results(id) ON DELETE CASCADE,
    rule_id        VARCHAR(255),
    severity       VARCHAR(50)  NOT NULL DEFAULT 'UNKNOWN',
    title          VARCHAR(512),
    description    TEXT,
    file_path      VARCHAR(1024),
    line_start     INT,
    line_end       INT,
    created_at     TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_findings_scan_result_id ON findings(scan_result_id);
CREATE INDEX IF NOT EXISTS idx_findings_severity ON findings(severity);
