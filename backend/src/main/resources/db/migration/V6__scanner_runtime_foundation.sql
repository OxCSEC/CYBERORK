CREATE TABLE scanner_configs (
    id               BIGSERIAL PRIMARY KEY,
    tool             VARCHAR(50)   NOT NULL UNIQUE,
    display_name     VARCHAR(255)  NOT NULL,
    image_repository VARCHAR(255)  NOT NULL,
    image_tag        VARCHAR(100)  NOT NULL,
    pull_policy      VARCHAR(50)   NOT NULL,
    enabled          BOOLEAN       NOT NULL DEFAULT TRUE,
    timeout_seconds  INT           NOT NULL DEFAULT 900,
    report_format    VARCHAR(50)   NOT NULL,
    default_arguments TEXT,
    last_pulled_at   TIMESTAMPTZ,
    created_at       TIMESTAMPTZ   NOT NULL DEFAULT now(),
    updated_at       TIMESTAMPTZ   NOT NULL DEFAULT now()
);

INSERT INTO scanner_configs (
    tool,
    display_name,
    image_repository,
    image_tag,
    pull_policy,
    enabled,
    timeout_seconds,
    report_format,
    default_arguments
) VALUES
    ('SEMGREP', 'Semgrep', 'semgrep/semgrep', '1.75.0', 'IF_NOT_PRESENT', TRUE, 900, 'json', '--config auto'),
    ('SYFT', 'Syft', 'anchore/syft', '1.20.0', 'IF_NOT_PRESENT', TRUE, 900, 'cyclonedx-json', ''),
    ('TRIVY', 'Trivy', 'aquasec/trivy', '0.57.1', 'REFRESH_DAILY', TRUE, 1200, 'json', '');

ALTER TABLE scan_results
    ADD COLUMN scanner_image VARCHAR(255),
    ADD COLUMN scanner_version VARCHAR(100),
    ADD COLUMN normalization_status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    ADD COLUMN normalization_error VARCHAR(2000);

CREATE INDEX idx_scanner_configs_tool ON scanner_configs(tool);
CREATE INDEX idx_scan_results_normalization_status ON scan_results(normalization_status);
