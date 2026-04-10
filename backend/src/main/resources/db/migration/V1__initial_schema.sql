-- V1__initial_schema.sql
-- Asset tablosu
 
CREATE TABLE assets (
    id             BIGSERIAL PRIMARY KEY,
    external_id    BIGINT      UNIQUE,
    name           VARCHAR(255) NOT NULL,
    namespace      VARCHAR(255) NOT NULL,
    repository_url VARCHAR(512) NOT NULL,
    default_branch VARCHAR(128) NOT NULL,
    type           VARCHAR(50)  NOT NULL DEFAULT 'REPOSITORY',
    last_synced_at TIMESTAMPTZ,
    created_at     TIMESTAMPTZ  NOT NULL,
    updated_at     TIMESTAMPTZ  NOT NULL
);
 
-- Scan sonuçları tablosu
 
CREATE TABLE scan_results (
    id             BIGSERIAL PRIMARY KEY,
    asset_id       BIGINT       NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
    tool           VARCHAR(50)  NOT NULL,
    status         VARCHAR(50)  NOT NULL DEFAULT 'PENDING',
    started_at     TIMESTAMPTZ  NOT NULL,
    finished_at    TIMESTAMPTZ,
    findings_count INT          NOT NULL DEFAULT 0,
    summary        VARCHAR(1000),
    raw_log        TEXT
);
 
-- Index'ler
 
CREATE INDEX idx_scan_results_asset_id ON scan_results(asset_id);
CREATE INDEX idx_scan_results_status   ON scan_results(status);
CREATE INDEX idx_assets_external_id    ON assets(external_id);