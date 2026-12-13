# Task list in order (team of 4)

## People

| Code | Person | Main job | Extra |
|---|---|---|---|
| **P1** | Chief + GitHub + pipeline owner | Coordination, Discord, board, docs, slides, demo | GitHub: repo, invites, protected `main`, secrets. Pipeline: Actions workflow, Discord notifications |
| **P2** | Containers | Podman: Containerfile, compose.yml, pinned images | Trivy + Gitleaks |
| **P3** | Security scans + deploy | Semgrep, npm audit, security report, deploy to Kubernetes from the pipeline | Adds its jobs to P1's workflow |
| **P4** | Kubernetes + monitoring | minikube, manifests, probes, limits | Prometheus + Grafana, dashboard |

**Pairs:** P1 + P3 (P3 adds security jobs and the deploy to P1's workflow) and P2 + P4 (image and Kubernetes + monitoring). P2 and P3 also work together on the security scans.

**Levels:** 🟢 easy, 🟡 medium, 🔴 hard

> Presentation date: to be confirmed with the professor (task 1). Work backwards from it. If time is short, the core comes before the bonus.

---

## PHASE 0: Preparation (everyone waits on this)

| # | Owner | Task | Level | Done when |
|---|---|---|---|---|
| 1 | P1 | Ask the professor: presentation date and length, deliverables, is Kubernetes mandatory? | 🟢 | Answers written in `docs/decisions.md` |
| 2 | P1 | Choose **one** repo and one owner. Send the exact link to everyone | 🟢 | Everyone confirms they see the same repo |
| 3 | P1 | Create the Discord server: `#github-feed`, `#pipeline`, `#décisions`, `#aide` | 🟢 | All 4 members joined |
| 4 | P1 | Invite all members to the repo | 🟢 | Everyone accepted and can clone |
| 5 | P1 | Protect `main`: Pull Request + 1 review required | 🟢 | Direct push to `main` is refused |
| 6 | P1 | Create the GitHub Projects board, one issue per task in this file, one owner per issue | 🟡 | Every task has an owner |
| 7 | P1 | Create the repo structure: `container/`, `k8s/`, `.github/workflows/`, `docs/`, README, `.gitignore` | 🟢 | Folders visible on GitHub |
| 8 | P1 | **Connect the GitHub webhook to Discord** (commits, PRs, deploys in `#github-feed`) | 🔴 | A test commit shows up in Discord |

---

## PHASE 1: The image (unlocks everything else)

| # | Owner | Task | Level | Done when |
|---|---|---|---|---|
| 9 | P2 | Install Podman, check it works (`podman --version`) | 🟢 | Command works |
| 10 | P2 | Build the image from the repo's code with `container/Containerfile` | 🟡 | Juice Shop opens on `http://localhost:3000` |
| 11 | P2 | **Pin both base images by digest** (node and distroless) | 🔴 | No floating tag in any `FROM` line |
| 12 | P2 | Write `container/compose.yml`, test `up` and `down` | 🟡 | One command starts the app |
| 13 | P2 | Tell the team the image name, tag and port in Discord | 🟢 | P3 and P4 know them |
| 14 | P2 | Generate a starting Kubernetes YAML with `podman kube generate` and give it to P4 | 🟡 | P4 received the file |
| 15 | P2 | Write `docs/conteneurs.md`, then open a Pull Request | 🟢 | PR reviewed and merged |

---

## PHASE 2: Pipeline and Kubernetes (in parallel)

### Pipeline (P1)

| # | Owner | Task | Level | Done when |
|---|---|---|---|---|
| 16 | P1 | Store `DISCORD_WEBHOOK` in GitHub Secrets (never in files) | 🟢 | Secret exists, nothing in the repo |
| 17 | P1 | **Write the workflow**: build with Podman, then test that the app responds | 🔴 | Green run on a Pull Request |
| 18 | P1 | **Discord notification** on success and failure (who, what, result) | 🔴 | Message appears in `#pipeline` |

### Kubernetes (P4)

| # | Owner | Task | Level | Done when |
|---|---|---|---|---|
| 19 | P4 | Get minikube working | 🟡 | `kubectl get nodes` shows a node |
| 20 | P4 | Write the manifests: Namespace, Deployment (`apps/v1`), Service NodePort | 🟡 | App reachable from the cluster |
| 21 | P4 | Add health probes and resource limits | 🟡 | Pod is `Ready`, limits visible |

---

## PHASE 3: Security scans

| # | Owner | Task | Level | Done when |
|---|---|---|---|---|
| 22 | P3 | Add **Semgrep** job (report-only first) | 🔴 | Job runs in the pipeline |
| 23 | P3 | Add **npm audit** job (report-only first) | 🔴 | Job runs in the pipeline |
| 24 | P2 | Add **Gitleaks** job (report-only first) | 🔴 | Job runs in the pipeline |
| 25 | P2 | Add **Trivy** job on the image (report-only first) | 🔴 | Job runs in the pipeline |
| 26 | P2 + P3 | Analyze results. Juice Shop has intentional holes, so explain which findings are expected | 🔴 | List of findings with explanations |
| 27 | P2 + P3 | Decide the rule: **at which severity does the pipeline fail?** Switch scans from report-only to blocking | 🟡 | Rule written in `docs/decisions.md` |
| 28 | P2 + P3 | Write `docs/securite.md` | 🟡 | PR merged |

> Tip: keep scans in report-only mode until the team agrees on the rule. Juice Shop is full of vulnerabilities, so a blocking scan would keep the pipeline red.

---

## PHASE 4: Deployment and monitoring

| # | Owner | Task | Level | Done when |
|---|---|---|---|---|
| 29 | P3 + P4 | **Deploy to Kubernetes only on `main`**, from the pipeline | 🔴 | A merge to `main` updates the cluster |
| 30 | P4 | **Set up Prometheus + Grafana** with Podman Compose, reading the app's metrics | 🔴 | Prometheus shows the app as a target |
| 31 | P4 + P1 | **Build a clear Grafana dashboard** for the demo | 🔴 | Dashboard shows live numbers |
| 32 | P1 | Check that Discord shows commits, pipelines and deployments | 🟡 | Full trace of who did what |

---

## PHASE 5: Documentation and presentation

| # | Owner | Task | Level | Done when |
|---|---|---|---|---|
| 33 | P1 | Draw the architecture diagram | 🟡 | Diagram in `docs/` |
| 34 | P1 | Update README and `docs/decisions.md` (decision, why, who, when) | 🟡 | Up to date |
| 35 | P1 | Write the **demo script**: one push triggers everything, step by step, with timing | 🔴 | Script tested once |
| 36 | P1 | Make the slides | 🟡 | Reviewed by the team |
| 37 | P1 | Record the **backup video** of the demo | 🟡 | Video works without Internet |
| 38 | All | **2 timed rehearsals**, everyone presents their part | 🟡 | Both done |
| 39 | All | Everyone can explain the **whole** project | 🟡 | Quick quiz in the team |

---

## BONUS (only when the core works)

Give it to whoever finishes first.

| # | Task | Level |
|---|---|---|
| B1 | OWASP ZAP dynamic scan | 🟡 |
| B2 | Terraform + Azure (Container Apps, Container Registry, Azure CLI), restricted by IP, `terraform destroy` after the demo | 🔴 |
| B3 | Buildah / Skopeo | 🟡 |

---

## Team rules (always)

- No direct push to `main`: one branch per task, one Pull Request reviewed by another person.
- Clear commit messages (example: `container: add compose.yml`). Never `git push --force`.
- **No secrets in the repo** (it is public). GitHub Secrets only.
- **Never use `latest`.** Pin exact versions.
- Every decision goes in `#décisions` and `docs/decisions.md`.
- Blocked for more than 30 minutes: ask in `#aide`.
- Team meeting of 15 minutes at least twice a week.
- Juice Shop must never be exposed openly on the Internet.

---

## Summary per person

**P1 (chief + GitHub + pipeline):** 1, 2, 3, 4, 5, 6, 7, 8, 16, 17, 18, 32, 33, 34, 35, 36, 37, 38, 39

**P2 (containers + image scans):** 9, 10, 11, 12, 13, 14, 15, 24, 25, 26, 27, 28, 38, 39

**P3 (security scans + deploy):** 22, 23, 26, 27, 28, 29, 38, 39

**P4 (Kubernetes + monitoring):** 19, 20, 21, 29, 30, 31, 38, 39
