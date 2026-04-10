CREATE TABLE gitlab_connections (
    id               BIGSERIAL PRIMARY KEY,
    name             VARCHAR(255) NOT NULL,
    base_url         VARCHAR(512) NOT NULL,
    token_encrypted  TEXT         NOT NULL,
    group_path       VARCHAR(512),
    enabled          BOOLEAN      NOT NULL DEFAULT TRUE,
    last_sync_at     TIMESTAMPTZ,
    last_sync_status VARCHAR(50),
    last_sync_message VARCHAR(1000),
    created_at       TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at       TIMESTAMPTZ  NOT NULL DEFAULT now()
);

ALTER TABLE assets
    DROP CONSTRAINT IF EXISTS assets_external_id_key;

ALTER TABLE assets
    ADD COLUMN gitlab_connection_id BIGINT REFERENCES gitlab_connections(id) ON DELETE SET NULL,
    ADD COLUMN path_with_namespace VARCHAR(512),
    ADD COLUMN ssh_url VARCHAR(512),
    ADD COLUMN visibility VARCHAR(50),
    ADD COLUMN archived BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN last_commit_sha VARCHAR(64),
    ADD COLUMN last_scanned_at TIMESTAMPTZ;

DROP INDEX IF EXISTS idx_assets_external_id;
CREATE UNIQUE INDEX IF NOT EXISTS idx_assets_connection_external_id
    ON assets(gitlab_connection_id, external_id);

CREATE TABLE scan_jobs (
    id            BIGSERIAL PRIMARY KEY,
    asset_id       BIGINT       NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
    branch         VARCHAR(255) NOT NULL,
    commit_sha     VARCHAR(64),
    requested_tools VARCHAR(255) NOT NULL,
    status         VARCHAR(50)  NOT NULL DEFAULT 'PENDING',
    summary        VARCHAR(1000),
    requested_by   VARCHAR(255),
    started_at     TIMESTAMPTZ  NOT NULL DEFAULT now(),
    finished_at    TIMESTAMPTZ
);

ALTER TABLE scan_results
    ADD COLUMN scan_job_id BIGINT REFERENCES scan_jobs(id) ON DELETE CASCADE,
    ADD COLUMN report_path VARCHAR(1024),
    ADD COLUMN report_format VARCHAR(50);

CREATE INDEX idx_scan_results_scan_job_id ON scan_results(scan_job_id);

ALTER TABLE findings
    ADD COLUMN asset_id BIGINT REFERENCES assets(id) ON DELETE CASCADE,
    ADD COLUMN scanner VARCHAR(50),
    ADD COLUMN category VARCHAR(50),
    ADD COLUMN package_name VARCHAR(255),
    ADD COLUMN package_version VARCHAR(255),
    ADD COLUMN cve VARCHAR(255),
    ADD COLUMN fingerprint VARCHAR(255),
    ADD COLUMN status VARCHAR(50) NOT NULL DEFAULT 'OPEN',
    ADD COLUMN first_seen_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    ADD COLUMN last_seen_at TIMESTAMPTZ NOT NULL DEFAULT now();

CREATE INDEX idx_findings_asset_id ON findings(asset_id);
CREATE INDEX idx_findings_fingerprint ON findings(fingerprint);

CREATE TABLE sbom_documents (
    id              BIGSERIAL PRIMARY KEY,
    asset_id        BIGINT       NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
    scan_result_id  BIGINT       NOT NULL REFERENCES scan_results(id) ON DELETE CASCADE,
    format          VARCHAR(50)  NOT NULL,
    artifact_path   VARCHAR(1024),
    component_count INT          NOT NULL DEFAULT 0,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE sbom_components (
    id               BIGSERIAL PRIMARY KEY,
    sbom_document_id BIGINT       NOT NULL REFERENCES sbom_documents(id) ON DELETE CASCADE,
    name             VARCHAR(255) NOT NULL,
    version          VARCHAR(255),
    type             VARCHAR(100),
    purl             VARCHAR(1024),
    licenses         VARCHAR(1024)
);

CREATE INDEX idx_sbom_documents_asset_id ON sbom_documents(asset_id);
CREATE INDEX idx_sbom_components_document_id ON sbom_components(sbom_document_id);
