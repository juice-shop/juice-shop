# PROGRESS TRACKER: DevSecOps Juice Shop

Last updated: 2026-12-04 by Chief
Presentation date: TO BE CONFIRMED (task 1)

Status values: `TODO` | `IN PROGRESS` | `BLOCKED` | `DONE`

## Team

| Code | Name | Main job |
|---|---|---|
| P1 | (name) | Chief + GitHub + pipeline owner: coordination, Discord, board, docs, slides, demo, repo, invites, protected main, secrets, GitHub Actions workflow, Discord notifications |
| P2 | (name) | Containers: Podman, Containerfile, compose.yml, Trivy, Gitleaks |
| P3 | (name) | Security scans + deploy: Semgrep, npm audit, security report, deploy to Kubernetes from the pipeline |
| P4 | (name) | Kubernetes + monitoring: minikube, manifests, probes, limits, Prometheus, Grafana |

## Tasks

### Phase 0: Preparation

| # | Owner | Task | Status | Last update | Note |
|---|---|---|---|---|---|
| 1 | P1 | Ask professor: date, length, deliverables, is Kubernetes mandatory | TODO | | |
| 2 | P1 | Choose ONE repo and send the link to everyone | TODO | | |
| 3 | P1 | Create Discord server and channels | TODO | | |
| 4 | P1 | Invite all members to the repo | TODO | | |
| 5 | P1 | Protect main (PR + 1 review) | TODO | | |
| 6 | P1 | Create GitHub Projects board, one issue per task | TODO | | |
| 7 | P1 | Create repo structure (container/, k8s/, .github/workflows/, docs/) | TODO | | |
| 8 | P1 | Connect GitHub webhook to Discord | TODO | | |

### Phase 1: The image

| # | Owner | Task | Status | Last update | Note |
|---|---|---|---|---|---|
| 9 | P2 | Install Podman and check it works | TODO | | |
| 10 | P2 | Build the image from the repo with container/Containerfile | TODO | | |
| 11 | P2 | Pin both base images by digest (node and distroless) | TODO | | |
| 12 | P2 | Write compose.yml, test up and down | TODO | | |
| 13 | P2 | Tell the team image name, tag and port | TODO | | |
| 14 | P2 | Generate starting Kubernetes YAML (podman kube generate) for P4 | TODO | | |
| 15 | P2 | Write docs/conteneurs.md and open PR | TODO | | |

### Phase 2: Pipeline and Kubernetes

| # | Owner | Task | Status | Last update | Note |
|---|---|---|---|---|---|
| 16 | P1 | Store DISCORD_WEBHOOK in GitHub Secrets | TODO | | |
| 17 | P1 | Write workflow: build with Podman + test app responds | TODO | | |
| 18 | P1 | Discord notification on success and failure | TODO | | |
| 19 | P4 | Get minikube working | TODO | | |
| 20 | P4 | Manifests: Namespace, Deployment (apps/v1), Service NodePort | TODO | | |
| 21 | P4 | Health probes and resource limits | TODO | | |

### Phase 3: Security scans

| # | Owner | Task | Status | Last update | Note |
|---|---|---|---|---|---|
| 22 | P3 | Semgrep job (report-only first) | TODO | | |
| 23 | P3 | npm audit job (report-only first) | TODO | | |
| 24 | P2 | Gitleaks job (report-only first) | TODO | | |
| 25 | P2 | Trivy job on the image (report-only first) | TODO | | |
| 26 | P2+P3 | Analyze results, explain expected findings | TODO | | |
| 27 | P2+P3 | Decide at which severity the pipeline fails | TODO | | |
| 28 | P2+P3 | Write docs/securite.md | TODO | | |

### Phase 4: Deployment and monitoring

| # | Owner | Task | Status | Last update | Note |
|---|---|---|---|---|---|
| 29 | P3+P4 | Deploy to Kubernetes only on main, from the pipeline | TODO | | |
| 30 | P4 | Set up Prometheus + Grafana with Podman Compose | TODO | | |
| 31 | P4+P1 | Build a clear Grafana dashboard | TODO | | |
| 32 | P1 | Check Discord shows commits, pipelines, deployments | TODO | | |

### Phase 5: Documentation and presentation

| # | Owner | Task | Status | Last update | Note |
|---|---|---|---|---|---|
| 33 | P1 | Architecture diagram | TODO | | |
| 34 | P1 | Update README and docs/decisions.md | TODO | | |
| 35 | P1 | Write demo script | TODO | | |
| 36 | P1 | Make the slides | TODO | | |
| 37 | P1 | Record backup video | TODO | | |
| 38 | All | 2 timed rehearsals | TODO | | |
| 39 | All | Everyone can explain the whole project | TODO | | |

### Bonus (only when the core works)

| # | Owner | Task | Status | Last update | Note |
|---|---|---|---|---|---|
| B1 | | OWASP ZAP dynamic scan | TODO | | |
| B2 | | Terraform + Azure | TODO | | |
| B3 | | Buildah / Skopeo | TODO | | |

## Decisions log

| Date | Decision | Why | Who |
|---|---|---|---|
| | | | |

## Blockers

| Date | Task # | Who is blocked | What is needed |
|---|---|---|---|
| | | | |
