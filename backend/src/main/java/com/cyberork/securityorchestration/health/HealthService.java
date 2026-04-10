package com.cyberork.securityorchestration.health;

import com.cyberork.securityorchestration.domain.scan.ScanResultRepository;
import com.cyberork.securityorchestration.domain.scan.ScanStatus;
import com.github.dockerjava.api.DockerClient;
import com.zaxxer.hikari.HikariDataSource;
import org.springframework.stereotype.Service;

import javax.sql.DataSource;
import java.sql.Connection;
import java.util.List;

@Service
public class HealthService {

    private final DataSource dataSource;
    private final DockerClient dockerClient;
    private final ScanResultRepository scanResultRepository;

    public HealthService(
        DataSource dataSource,
        DockerClient dockerClient,
        ScanResultRepository scanResultRepository
    ) {
        this.dataSource = dataSource;
        this.dockerClient = dockerClient;
        this.scanResultRepository = scanResultRepository;
    }

    public HealthOverviewResponse getHealthOverview() {
        HealthCheckResult apiResult = new HealthCheckResult("Healthy", "Spring Boot API responding", "success");
        HealthCheckResult databaseResult = checkDatabase();
        HealthCheckResult scannerResult = checkScannerRuntime();

        return new HealthOverviewResponse(
            List.of(
                new HealthServiceResponse("Frontend Gateway", "Healthy", "UI loaded successfully", "success"),
                new HealthServiceResponse("Backend API", apiResult.status(), apiResult.detail(), apiResult.tone()),
                new HealthServiceResponse("PostgreSQL", databaseResult.status(), databaseResult.detail(), databaseResult.tone()),
                new HealthServiceResponse("Scanner Runtime", scannerResult.status(), scannerResult.detail(), scannerResult.tone())
            ),
            List.of(
                new HealthMetricResponse("DB Connections", resolveDatabaseConnections()),
                new HealthMetricResponse("Worker Queue", resolveWorkerQueue())
            )
        );
    }

    private HealthCheckResult checkDatabase() {
        try (Connection connection = dataSource.getConnection()) {
            boolean valid = connection.isValid(2);
            if (valid) {
                return new HealthCheckResult("Healthy", "Database connection is valid", "success");
            }
            return new HealthCheckResult("Unavailable", "Database connection validation failed", "danger");
        } catch (Exception exception) {
            return new HealthCheckResult("Unavailable", exception.getMessage(), "danger");
        }
    }

    private HealthCheckResult checkScannerRuntime() {
        long runningScans = scanResultRepository.findAll().stream()
            .filter(scan -> scan.getStatus() == ScanStatus.RUNNING)
            .count();

        try {
            dockerClient.pingCmd().exec();
            if (runningScans > 0) {
                return new HealthCheckResult("Degraded", runningScans + " running scan job(s)", "warn");
            }
            return new HealthCheckResult("Healthy", "Docker scanner runtime reachable", "success");
        } catch (Exception exception) {
            return new HealthCheckResult("Unavailable", "Docker runtime unreachable", "danger");
        }
    }

    private String resolveDatabaseConnections() {
        if (dataSource instanceof HikariDataSource hikariDataSource) {
            int activeConnections = hikariDataSource.getHikariPoolMXBean() != null
                ? hikariDataSource.getHikariPoolMXBean().getActiveConnections()
                : 0;
            int maxConnections = hikariDataSource.getMaximumPoolSize();
            return activeConnections + " / " + maxConnections;
        }
        return "N/A";
    }

    private String resolveWorkerQueue() {
        long runningScans = scanResultRepository.findAll().stream()
            .filter(scan -> scan.getStatus() == ScanStatus.RUNNING)
            .count();
        return runningScans + " Running";
    }

    private record HealthCheckResult(
        String status,
        String detail,
        String tone
    ) {
    }
}
