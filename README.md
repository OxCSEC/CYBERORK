# CyberOrk Security Orchestration Platform

CyberOrk is a starter skeleton for a security orchestration platform built with Spring Boot and React. It pulls repositories from GitLab, triggers containerized security tools such as Semgrep, OWASP ZAP, and Trivy through Docker, and reports the results through a modern web interface.

## 1. Architecture Overview

### Backend

- `Java 17`
- `Spring Boot 3.x`
- `Spring WebFlux WebClient` for GitLab API integration
- `Spring Data JPA` for persistence
- `docker-java` for scanner container orchestration
- `PostgreSQL` in Docker Compose, `H2` fallback for lightweight local development

### Frontend

- `React 18`
- `Vite`
- `TypeScript`
- `react-router-dom`
- `Tailwind CSS`
- `shadcn/ui-style component structure` with reusable UI primitives

## 2. Project Structure

```text
CyberOrk/
├── backend/
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/cyberork/securityorchestration/
│       │   ├── config/
│       │   ├── dashboard/
│       │   ├── domain/
│       │   │   ├── asset/
│       │   │   └── scan/
│       │   ├── integration/
│       │   │   ├── gitlab/
│       │   │   └── scanner/
│       │   └── workflow/
│       └── resources/
└── frontend/
    ├── package.json
    ├── tailwind.config.ts
    └── src/
        ├── components/
        │   ├── layout/
        │   └── ui/
        ├── lib/
        ├── pages/
        └── main.tsx
```

## 3. Backend Module Breakdown

### Core domain

- `Asset`: GitLab repository or managed code asset
- `ScanResult`: a single scanner execution result

### Integration layer

- `GitLabClient`: wraps GitLab REST calls through `WebClient`
- `DockerScannerService`: triggers scanner containers with runtime parameters

### API layer

- `AssetController`: asset listing and GitLab sync
- `WorkflowController`: scan trigger endpoint
- `DashboardController`: summary stats for UI

## 4. Docker Compose Startup

The fastest way to run the full stack is with Docker Compose.

### Prepare environment

1. Copy `.env.example` to `.env`
2. Update `GITLAB_BASE_URL` and `GITLAB_TOKEN`
3. Make sure Docker daemon is running

### Run everything

```bash
docker compose up --build
```

Services:

- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8080`
- PostgreSQL: internal Compose network on `postgres:5432`

The compose stack includes:

- `frontend`: React app served by Nginx
- `backend`: Spring Boot API
- `postgres`: application database

The backend container mounts:

- `/var/run/docker.sock` to trigger scanner containers from inside Spring Boot
- `./runtime/workspaces` as the scanner workspace root

## 5. Local Startup Without Docker

### Prerequisites

1. Install `Java 17+`
2. Install `Node.js 20+`
3. Install `Docker`
4. Make sure Docker daemon is running

### Backend

```bash
cd backend
mvn spring-boot:run
```

Backend runs on `http://localhost:8080`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`.

## 6. Configuration

Update [application.yml](/home/ozzy/Documents/CyberOrk/backend/src/main/resources/application.yml) with your environment values:

- `app.gitlab.base-url`
- `app.gitlab.token`
- `app.scanner.workspace-root`
- `app.scanner.docker-host`

Example:

```yaml
app:
  gitlab:
    base-url: https://gitlab.example.com/api/v4
    token: ${GITLAB_TOKEN:change-me}
  scanner:
    workspace-root: /tmp/cyberork/workspaces
    docker-host: unix:///var/run/docker.sock
```

## 7. Example Scan Flow

### Sync repositories from GitLab

```bash
curl -X POST http://localhost:8080/api/assets/sync
```

### Trigger a SAST scan

```bash
curl -X POST http://localhost:8080/api/workflows/scans \
  -H "Content-Type: application/json" \
  -d '{
    "assetId": 1,
    "tool": "SEMGREP",
    "image": "semgrep/semgrep:latest",
    "arguments": ["semgrep", "scan", "--config", "auto", "/workspace"]
  }'
```

## 8. Docker Scanner Example

The backend scanner implementation is in [DockerScannerService.java](/home/ozzy/Documents/CyberOrk/backend/src/main/java/com/cyberork/securityorchestration/integration/scanner/DockerScannerService.java). The core execution pattern is:

```java
CreateContainerResponse container = dockerClient.createContainerCmd("semgrep/semgrep:latest")
    .withHostConfig(HostConfig.newHostConfig()
        .withBinds(new Bind(localRepoPath, new Volume("/workspace")))
        .withAutoRemove(true))
    .withCmd("semgrep", "scan", "--config", "auto", "/workspace")
    .exec();

dockerClient.startContainerCmd(container.getId()).exec();
Integer exitCode = dockerClient.waitContainerCmd(container.getId())
    .start()
    .awaitStatusCode();
```

You can swap `image` and `cmd` per tool:

- `SEMGREP` for SAST
- `owasp/zap2docker-stable` for DAST
- `aquasec/trivy` for SCA and image scanning

## 9. Suggested Next Steps

1. Add Flyway migrations and version your schema explicitly.
2. Add GitLab webhook support for automatic scan triggers.
3. Persist raw reports as JSON and parse findings into normalized tables.
4. Add authentication with Spring Security and JWT/OAuth2.
5. Introduce async execution with queue support such as Kafka or RabbitMQ.
6. Add tool-specific adapters for Semgrep, ZAP, and Trivy output parsing.

## 10. Clean Code Notes

- Domain objects are separated from integrations and web controllers.
- Configuration is isolated under `config`.
- DTOs are used for workflow requests and dashboard summaries.
- The scanner contract is expressed through the `ScannerService` interface so implementations can evolve independently.
