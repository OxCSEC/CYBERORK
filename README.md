# CyberOrk

CyberOrk is a full-stack security orchestration platform that synchronizes source-code repositories from GitLab, executes containerized security scanners through Docker, and presents findings, SBOM data, and scan activity through a web interface.

## Overview

This repository currently includes:

- `backend/` - Spring Boot API, orchestration logic, persistence, and scanner runtime integration
- `frontend/` - React-based user interface
- `compose.yml` - local multi-container stack for PostgreSQL, backend, and frontend
- `runtime/` - mounted runtime area for workspaces, artifacts, cache, and temporary files

## Key Capabilities

- Register and test GitLab connections
- Synchronize GitLab repositories into an internal asset inventory
- Start multi-tool scan jobs per asset and branch
- Execute `SEMGREP`, `SYFT`, and `TRIVY` scans through Docker
- Persist scan jobs, scan results, artifacts, findings, and SBOM records
- Display normalized findings and SBOM data in dedicated UI views
- Provide login and basic user management
- Expose dashboard and health summary endpoints

## Architecture

### Backend

The backend is built with:

- `Java 17`
- `Spring Boot 3.3.4`
- `Spring WebFlux WebClient` for GitLab API integration
- `Spring Data JPA`
- `Flyway`
- `PostgreSQL` for containerized environments
- file-based `H2` for lightweight local development
- `docker-java` for scanner container orchestration
- `JGit` for repository clone, fetch, checkout, and reset workflows

Core backend areas:

- `domain/integration` - GitLab connection management, encryption, sync flow
- `domain/asset` - asset inventory
- `domain/scan` - asynchronous scan jobs and result aggregation
- `domain/finding` - normalized security findings
- `domain/sbom` - SBOM persistence and retrieval
- `domain/user` - authentication and user management
- `health` - system health overview
- `integration/scanner` - scanner adapters and Docker execution runtime
- `integration/repository` - repository workspace preparation

### Frontend

The frontend is built with:

- `React 18`
- `Vite 5`
- `TypeScript`
- `react-router-dom`
- `Tailwind CSS`

Primary screens:

- `Login`
- `Dashboard`
- `Assets`
- `Vulnerability`
- `SBOM`
- `Scan`
- `Integration`
- `Users`
- `Settings`

## Important Notes

- The frontend includes route protection, but authentication is not yet token-based; the active user is stored in `localStorage`.
- `ZAP` exists in the scan tool enum, but there is no active ZAP adapter in the current implementation. In practice, the supported scanners are `Semgrep`, `Syft`, and `Trivy`.

## Repository Structure

```text
CyberOrk/
├── backend/
├── frontend/
├── runtime/
│   └── workspaces/
├── compose.yml
├── .env.example
└── README.md
```

## API Summary

Main API endpoints currently available:

- `POST /api/auth/login`
- `GET /api/auth/user/{id}`
- `GET /api/auth/users`
- `POST /api/auth/users`
- `PUT /api/auth/users/{id}`
- `DELETE /api/auth/users/{id}`
- `GET /api/dashboard/summary`
- `GET /api/health`
- `GET /api/assets`
- `POST /api/assets/sync`
- `GET /api/findings`
- `GET /api/sbom`
- `GET /api/integrations/gitlab`
- `POST /api/integrations/gitlab`
- `POST /api/integrations/gitlab/test`
- `GET /api/scan-jobs`
- `GET /api/scan-jobs/{id}`
- `GET /api/scan-jobs/{id}/results`
- `GET /api/scan-jobs/{id}/findings`
- `GET /api/scan-jobs/{id}/sbom`
- `GET /api/scan-jobs/{id}/artifacts`
- `GET /api/scan-jobs/{id}/progress`
- `POST /api/scan-jobs`

The older `workflow` endpoint still exists in the codebase, but the current operational flow is centered on `scan-jobs`.

## Scan Workflow

The current scan flow works as follows:

1. A user creates or tests a GitLab connection.
2. `POST /api/assets/sync` imports repositories from the active GitLab connection into the asset inventory.
3. A scan is started from the UI by selecting an asset, branch, and scanner set.
4. The backend creates a `scan_job` record and dispatches execution asynchronously.
5. The repository is cloned or refreshed under `runtime/workspaces` using JGit.
6. The selected scanners are executed as Docker containers.
7. Generated artifacts are written under `runtime/artifacts`.
8. Findings and SBOM content are normalized and persisted.
9. The frontend displays job details, findings, and SBOM records through dedicated views.

## Supported Scanners

Default scanner configuration is seeded through Flyway migrations for:

- `SEMGREP`
- `SYFT`
- `TRIVY`

Expected outputs:

- `Semgrep` - JSON findings report
- `Syft` - `CycloneDX JSON` SBOM output
- `Trivy` - JSON vulnerability report

## Quick Start with Docker Compose

The fastest way to run the full application locally is with Docker Compose.

### 1. Prepare environment variables

Copy `.env.example` to `.env` and update at least the following values:

```env
GITLAB_BASE_URL=https://gitlab.example.com/api/v4
GITLAB_TOKEN=change-me
```

Notes:

- GitLab connections can also be created from the UI, so `.env` is primarily useful for initial or default configuration.
- GitLab tokens are stored encrypted on the backend.

### 2. Start the stack

```bash
docker compose up --build
```

Services:

- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8080`
- PostgreSQL: available inside the Compose network at `postgres:5432`

Compose services:

- `postgres` - application database
- `backend` - Spring Boot API
- `frontend` - React application served through Nginx

Mounted runtime paths:

- `/var/run/docker.sock` - required for launching scanner containers from the backend
- `./runtime:/tmp/cyberork` - workspace, artifact, cache, and temporary runtime storage

## Local Development

### Requirements

- `Java 17+`
- `Maven`
- `Node.js 20+`
- `npm`
- `Docker`

### Backend

```bash
cd backend
mvn spring-boot:run
```

Default local backend behavior:

- URL: `http://localhost:8080`
- Database: `jdbc:h2:file:./data/cyberork`
- Flyway enabled
- H2 console enabled by default

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend runs by default at `http://localhost:5173`.

During local development, Vite proxies `/api` requests to the backend.

## Environment Variables

The backend actively uses the following configuration values:

```yaml
GITLAB_BASE_URL
GITLAB_TOKEN
DOCKER_HOST
SCANNER_WORKSPACE_ROOT
SCANNER_ARTIFACT_ROOT
SCANNER_CACHE_ROOT
SCANNER_TMP_ROOT
SCANNER_TRIVY_CACHE_ROOT
SCANNER_SEMGREP_CACHE_ROOT
APP_CRYPTO_PASSWORD
APP_CRYPTO_SALT
SPRING_DATASOURCE_URL
SPRING_DATASOURCE_DRIVER_CLASS_NAME
SPRING_DATASOURCE_USERNAME
SPRING_DATASOURCE_PASSWORD
SPRING_FLYWAY_ENABLED
SPRING_H2_CONSOLE_ENABLED
```

Do not keep these values at their defaults in production-like environments:

- `APP_CRYPTO_PASSWORD`
- `APP_CRYPTO_SALT`

## Demo Accounts

The application seeds default users on startup.

Login page demo accounts:

- `admin@cyberork.com / admin123`
- `analyst@cyberork.com / analyst123`
- `viewer@cyberork.com / viewer123`

Additional sample users created for the Users page:

- `ayse.demir@cyberork.io / password123`
- `mert.kaya@cyberork.io / password123`
- `selin.yildiz@cyberork.io / password123`

## Example Usage

### Create a GitLab connection

```bash
curl -X POST http://localhost:8080/api/integrations/gitlab \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Primary GitLab",
    "baseUrl": "https://gitlab.example.com/api/v4",
    "token": "glpat-xxx",
    "groupPath": "platform/security",
    "enabled": true
  }'
```

### Synchronize assets

```bash
curl -X POST http://localhost:8080/api/assets/sync
```

### Start a scan job

```bash
curl -X POST http://localhost:8080/api/scan-jobs \
  -H "Content-Type: application/json" \
  -d '{
    "assetId": 1,
    "branch": "main",
    "tools": ["SEMGREP", "SYFT", "TRIVY"],
    "requestedByUserId": "USER_ID"
  }'
```

### Retrieve scan job details

```bash
curl http://localhost:8080/api/scan-jobs/1
```

## Database and Migrations

- Flyway migrations are located under `backend/src/main/resources/db/migration`
- Hibernate runs with `ddl-auto=validate`
- PostgreSQL is used in Compose and containerized environments
- file-based H2 is kept as a lightweight local fallback

## Known Limitations

- Frontend authentication is persistent but still client-side session based
- Role-based endpoint authorization is not yet enforced
- There is no complete ZAP scanner adapter yet
- Parts of the dashboard still display mock data
- Scanner execution requires backend access to the Docker daemon

## Verification

Before this README update, the following checks were run successfully:

```bash
cd backend && mvn -q test
cd frontend && npm run build
```
