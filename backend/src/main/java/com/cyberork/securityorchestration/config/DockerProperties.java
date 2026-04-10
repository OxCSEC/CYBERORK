package com.cyberork.securityorchestration.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.scanner")
public class DockerProperties {

    private String dockerHost = "unix:///var/run/docker.sock";
    private String workspaceRoot = "/tmp/cyberork/workspaces";
    private String artifactRoot = "/tmp/cyberork/artifacts";
    private String cacheRoot = "/tmp/cyberork/cache";
    private String tmpRoot = "/tmp/cyberork/tmp";
    private String trivyCacheRoot = "/tmp/cyberork/cache/trivy";
    private String semgrepCacheRoot = "/tmp/cyberork/cache/semgrep";

    public String getDockerHost() {
        return dockerHost;
    }

    public void setDockerHost(String dockerHost) {
        this.dockerHost = dockerHost;
    }

    public String getWorkspaceRoot() {
        return workspaceRoot;
    }

    public void setWorkspaceRoot(String workspaceRoot) {
        this.workspaceRoot = workspaceRoot;
    }

    public String getArtifactRoot() {
        return artifactRoot;
    }

    public void setArtifactRoot(String artifactRoot) {
        this.artifactRoot = artifactRoot;
    }

    public String getCacheRoot() {
        return cacheRoot;
    }

    public void setCacheRoot(String cacheRoot) {
        this.cacheRoot = cacheRoot;
    }

    public String getTmpRoot() {
        return tmpRoot;
    }

    public void setTmpRoot(String tmpRoot) {
        this.tmpRoot = tmpRoot;
    }

    public String getTrivyCacheRoot() {
        return trivyCacheRoot;
    }

    public void setTrivyCacheRoot(String trivyCacheRoot) {
        this.trivyCacheRoot = trivyCacheRoot;
    }

    public String getSemgrepCacheRoot() {
        return semgrepCacheRoot;
    }

    public void setSemgrepCacheRoot(String semgrepCacheRoot) {
        this.semgrepCacheRoot = semgrepCacheRoot;
    }
}
