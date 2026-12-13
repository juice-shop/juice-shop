# DevSecOps Juice Shop Pipeline

An end-to-end DevSecOps pipeline around the intentionally vulnerable
[OWASP Juice Shop](https://owasp.org/www-project-juice-shop/): build, test, scan,
deploy, monitor, and announce — automatically, on every pull request and merge.

> Juice Shop is _intentionally insecure_. This project never exposes it publicly;
> it runs locally, in a test cluster, and in the pipeline only.

## Team Roles

| Code | Role | Responsibilities |
|---|---|---|
| P1 | Chief + GitHub + pipeline | Coordination, Discord, board, docs, slides, demo; repo, invites, protected `master`, secrets, GitHub Actions workflow, Discord notifications |
| P2 | Containers | Podman, `Containerfile`, `compose.yml`, pinned images; Trivy + Gitleaks |
| P3 | Security scans + deploy | Semgrep, npm audit, security report, deploy to Kubernetes from the pipeline |
| P4 | Kubernetes + monitoring | minikube, manifests, probes, limits; Prometheus + Grafana |

## Architecture Overview

```
Plan -> Code -> Build -> Test -> Scan -> Deploy -> Watch -> Announce
```

- **Build (Podman):** the app is packaged into a container image from `container/Containerfile`.
- **CI (GitHub Actions):** builds with Podman, tests that the app responds, and runs on every pull request.
- **Security scans:** Semgrep (SAST), npm audit (dependencies), Gitleaks (secrets), Trivy (image). Report-only until the team agrees on a blocking threshold.
- **Deploy (Kubernetes):** manifests live in `k8s/`, tested locally with minikube.
- **Monitoring (Prometheus + Grafana):** scrapes app metrics and renders dashboards.
- **Notifications (Discord):** commits, pipeline results, and deployments are posted to the team channels.

## Pipeline Status

> Task 17 (Podman build + app test workflow) is in progress.

| Workflow | File | Status |
|---|---|---|
| Discord test | `.github/workflows/discord-test.yml` | Active (push + pull_request) |
| Security scans | `.github/workflows/security.yml` | Report-only (Semgrep + npm audit) |
| Build & test | `.github/workflows/` | Planned (Task 17) |

See the **Actions** tab for live run history.
