# CyberOrk

CyberOrk, GitLab'deki kaynak kod depolarini envantere alip Docker uzerinden guvenlik taramalari calistiran ve sonuclari tek panelde gosteren bir security orchestration uygulamasidir.

Bu repo su anda calisan bir full-stack uygulama icerir:

- `backend/`: Spring Boot 3 + JPA + Flyway + Docker scanner runtime
- `frontend/`: React 18 + Vite + TypeScript + Tailwind tabanli web arayuzu
- `compose.yml`: PostgreSQL + backend + frontend stack'i
- `runtime/`: repository checkout, artifact ve cache klasorleri icin host mount alani

## Ozellikler

- GitLab connection kaydetme ve baglanti testi
- Aktif GitLab connection uzerinden repository envanteri senkronizasyonu
- Asset bazli scan job baslatma
- `SEMGREP`, `SYFT` ve `TRIVY` ile Docker tabanli tarama calistirma
- Scan job, scan result, artifact, finding ve SBOM kayitlarini veritabaninda tutma
- Vulnerability ve SBOM ekranlarinda normalize edilmis sonuclari listeleme
- Kullanici girisi ve temel kullanici yonetimi
- Dashboard ve health ozeti

## Mevcut Mimari

### Backend

- `Java 17`
- `Spring Boot 3.3.4`
- `Spring WebFlux WebClient` ile GitLab API entegrasyonu
- `Spring Data JPA`
- `Flyway`
- `PostgreSQL` veya lokal gelistirmede file-based `H2`
- `docker-java` ile container scanner orchestration
- `JGit` ile repository clone/fetch/checkout

Ana backend modulleri:

- `domain/integration`: GitLab connection kaydi, sifreleme, sync
- `domain/asset`: asset envanteri
- `domain/scan`: async scan job orkestrasyonu ve job detaylari
- `domain/finding`: normalize edilmis bulgular
- `domain/sbom`: SBOM kayitlari
- `domain/user`: login ve kullanici yonetimi
- `health`: servis saglik ozeti
- `integration/scanner`: tool adapter'lari ve Docker runtime
- `integration/repository`: repository workspace hazirlama

### Frontend

- `React 18`
- `Vite 5`
- `TypeScript`
- `react-router-dom`
- `Tailwind CSS`

Baslica ekranlar:

- `Login`
- `Dashboard`
- `Assets`
- `Vulnerability`
- `SBOM`
- `Scan`
- `Integration`
- `Users`
- `Settings`

Not:

- Frontend route guard var, ancak oturum JWT/cookie tabanli degil; kullanici bilgisi `localStorage` icinde tutuluyor.
- `ZAP` enum seviyesinde tanimli olsa da mevcut kodda calisan bir ZAP adapter'i bulunmuyor. Pratikte aktif scan araclari `Semgrep`, `Syft` ve `Trivy`.

## Dizin Yapisi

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

## Backend API Ozeti

Su anda uygulamada bulunan ana endpoint'ler:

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

Eski `workflow` endpoint'i kod tabaninda duruyor, ancak yeni akisin merkezinde `scan-jobs` yapisi var.

## Scan Akisi

Uygulamanin guncel tarama akisi su sekilde calisir:

1. Kullanici GitLab connection olusturur veya test eder.
2. `POST /api/assets/sync` ile aktif GitLab connection altindaki projeler asset olarak kaydedilir.
3. Scan ekranindan bir asset, branch ve arac listesi secilir.
4. Backend bir `scan_job` kaydi acar ve isi async olarak kuyruga verir.
5. Repository, `runtime/workspaces` altinda JGit ile clone/fetch edilir.
6. Secilen araclar Docker container olarak calistirilir.
7. Cikan artifact dosyalari `runtime/artifacts` altina yazilir.
8. Normalize edilen bulgular `findings` ve `sbom` tablolarina aktarilir.
9. Frontend scan detail, vulnerability ve sbom ekranlari bu verileri gosterir.

## Desteklenen Scanner'lar

Varsayilan scanner konfigurasyonlari Flyway migration'lari ile gelir:

- `SEMGREP`
- `SYFT`
- `TRIVY`

Beklenen ciktilar:

- `Semgrep`: JSON finding raporu
- `Syft`: `CycloneDX JSON` SBOM
- `Trivy`: JSON vulnerability raporu

## Hizli Baslangic: Docker Compose

En hizli calisma sekli compose stack'ini ayaga kaldirmaktir.

### 1. Ortam degiskenlerini hazirla

`.env.example` dosyasini `.env` olarak kopyalayin ve en az su degerleri guncelleyin:

```env
GITLAB_BASE_URL=https://gitlab.example.com/api/v4
GITLAB_TOKEN=change-me
```

Onemli not:

- GitLab connection'lari UI uzerinden de kaydedilebildigi icin `.env` sadece ilk/varsayilan konfigurasyon icin gerekir.
- Token'lar backend tarafinda sifrelenerek saklanir.

### 2. Stack'i baslat

```bash
docker compose up --build
```

Servisler:

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:8080`
- PostgreSQL: compose network icinde `postgres:5432`

Compose yapisi:

- `postgres`: uygulama veritabani
- `backend`: Spring Boot API
- `frontend`: Nginx uzerinden servis edilen React uygulamasi

Mount edilen yollar:

- `/var/run/docker.sock` -> scanner container'larini backend icinden baslatmak icin
- `./runtime:/tmp/cyberork` -> workspace, artifact, cache ve tmp klasorleri icin

## Lokal Gelistirme

### Gereksinimler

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

Varsayilan lokal backend ayarlari:

- URL: `http://localhost:8080`
- DB: `jdbc:h2:file:./data/cyberork`
- Flyway aktif
- H2 console varsayilan olarak acik

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend varsayilan olarak `http://localhost:5173` adresinde calisir.

Vite config nedeniyle `/api` istekleri lokalde backend'e proxy edilir.

## Ortam Degiskenleri

Backend tarafinda aktif kullanilan baslica degiskenler:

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

Uretim benzeri kullanimda su iki degeri varsayilan halinde birakmayin:

- `APP_CRYPTO_PASSWORD`
- `APP_CRYPTO_SALT`

## Demo Kullanici Bilgileri

Uygulama ilk acilista varsayilan kullanicilari seed eder.

Login ekrani icin hazir hesaplar:

- `admin@cyberork.com / admin123`
- `analyst@cyberork.com / analyst123`
- `viewer@cyberork.com / viewer123`

Users paneli icin ek ornek kayitlar:

- `ayse.demir@cyberork.io / password123`
- `mert.kaya@cyberork.io / password123`
- `selin.yildiz@cyberork.io / password123`

## Ornek Kullanim

### GitLab connection olustur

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

### Asset senkronize et

```bash
curl -X POST http://localhost:8080/api/assets/sync
```

### Scan job baslat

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

### Scan job detayini gor

```bash
curl http://localhost:8080/api/scan-jobs/1
```

## Veritabani ve Migration

- Flyway migration dosyalari `backend/src/main/resources/db/migration` altindadir.
- Hibernate `ddl-auto=validate` ile calisir.
- Compose modunda PostgreSQL kullanilir.
- Lokal hizli gelistirme icin file-based H2 fallback olarak kullanilir.

## Bilinen Sinirlar

- Frontend authentication kalici ama sadece client-side session mantiginda calisiyor.
- Rol bazli endpoint authorization henuz uygulanmamis.
- `ZAP` icin tam scan adapter'i yok.
- Dashboard ekraninin bir kismi halen mock veri gosteriyor.
- Scanner container'larinin calismasi icin Docker daemon'a backend'in erisebilmesi gerekiyor.

## Dogrulama

Bu repo uzerinde README guncellenmeden once su kontroller calistirildi:

```bash
cd backend && mvn -q test
cd frontend && npm run build
```

Her iki komut da basarili tamamlandi.
