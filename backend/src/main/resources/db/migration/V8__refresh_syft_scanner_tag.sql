UPDATE scanner_configs
SET image_tag = 'v1.40.0',
    updated_at = now()
WHERE tool = 'SYFT';
