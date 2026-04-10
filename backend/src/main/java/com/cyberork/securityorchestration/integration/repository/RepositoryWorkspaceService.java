package com.cyberork.securityorchestration.integration.repository;

import com.cyberork.securityorchestration.config.DockerProperties;
import com.cyberork.securityorchestration.domain.asset.Asset;
import com.cyberork.securityorchestration.domain.integration.GitLabConnectionService;
import com.cyberork.securityorchestration.integration.scanner.ScannerRuntimePaths;
import org.eclipse.jgit.api.CreateBranchCommand;
import org.eclipse.jgit.api.Git;
import org.eclipse.jgit.api.ResetCommand;
import org.eclipse.jgit.lib.Repository;
import org.eclipse.jgit.transport.UsernamePasswordCredentialsProvider;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.nio.file.Files;
import java.nio.file.Path;

@Service
public class RepositoryWorkspaceService {

    private final GitLabConnectionService gitLabConnectionService;
    private final ScannerRuntimePaths scannerRuntimePaths;

    public RepositoryWorkspaceService(
        GitLabConnectionService gitLabConnectionService,
        ScannerRuntimePaths scannerRuntimePaths
    ) {
        this.gitLabConnectionService = gitLabConnectionService;
        this.scannerRuntimePaths = scannerRuntimePaths;
    }

    @Transactional
    public RepositoryWorkspace prepareWorkspace(Asset asset, String requestedBranch) throws Exception {
        scannerRuntimePaths.ensureRuntimeRoots();
        Path assetWorkspace = scannerRuntimePaths.assetWorkspaceRoot(asset.getId());
        Path repositoryWorkspace = scannerRuntimePaths.assetRepositoryPath(asset.getId());
        Files.createDirectories(assetWorkspace);

        String branch = StringUtils.hasText(requestedBranch) ? requestedBranch : asset.getDefaultBranch();
        UsernamePasswordCredentialsProvider credentialsProvider = buildCredentials(asset);

        Git git = Files.exists(repositoryWorkspace.resolve(".git"))
            ? Git.open(repositoryWorkspace.toFile())
            : Git.cloneRepository()
                .setURI(asset.getRepositoryUrl())
                .setDirectory(repositoryWorkspace.toFile())
                .setCredentialsProvider(credentialsProvider)
                .call();

        git.fetch()
            .setRemote("origin")
            .setCredentialsProvider(credentialsProvider)
            .setRemoveDeletedRefs(true)
            .call();

        checkoutBranch(git, branch);

        git.reset()
            .setMode(ResetCommand.ResetType.HARD)
            .setRef("origin/" + branch)
            .call();

        String commitSha = git.getRepository().resolve("HEAD").name();
        git.close();
        return new RepositoryWorkspace(repositoryWorkspace, branch, commitSha);
    }

    private UsernamePasswordCredentialsProvider buildCredentials(Asset asset) {
        if (asset.getGitLabConnection() == null) {
            throw new IllegalStateException("Asset is not associated with a GitLab connection");
        }
        String token = gitLabConnectionService.decryptToken(asset.getGitLabConnection());
        return new UsernamePasswordCredentialsProvider("oauth2", token);
    }

    private void checkoutBranch(Git git, String branch) throws Exception {
        Repository repository = git.getRepository();
        boolean localBranchExists = repository.findRef(branch) != null;
        if (localBranchExists) {
            git.checkout()
                .setName(branch)
                .setForced(true)
                .call();
            return;
        }

        git.checkout()
            .setCreateBranch(true)
            .setName(branch)
            .setStartPoint("origin/" + branch)
            .setUpstreamMode(CreateBranchCommand.SetupUpstreamMode.TRACK)
            .call();
    }
}
