# 5-Minute Final Demo Script — DevSecOps Pipeline (OWASP Juice Shop)

> **Hard limit: 5:00 total.** The clock starts when P1 begins speaking and stops at 5:00. If a section runs long, shorten the next section — do not let the demo go past 5:00.

## Roles and tools (quick reference)

| Person | Role | Main focus in the demo |
|---|---|---|
| P1 | Chief + GitHub + pipeline owner | Intro, architecture, GitHub Actions CI, GHCR publish, deploy, Discord, conclusion |
| P2 | Containers | Containerfile/image, Podman build, compose (supports container questions) |
| P3 | Security scans + deploy | Semgrep SAST, npm audit SCA, security summary, deploy support |
| P4 | Kubernetes + monitoring | Minikube, `k8s/juice.yaml`, probes/limits, Prometheus + Grafana |

**Tools shown:** GitHub Actions, Podman, Semgrep, npm audit, GHCR, Kubernetes/Minikube, Discord, Prometheus + Grafana.

## Pre-demo setup (do 10–15 minutes before presenting)

- [ ] Confirm **GitHub Actions is enabled** and workflows are running on `yahyaprogrammation-eng/juice-shop`.
- [ ] Confirm the **Discord webhook works** — a run finish posts to `#devops-notif`.
- [ ] Confirm the **GHCR package is public**: `ghcr.io/yahyaprogrammation-eng/juice-shop:1.0.0` (and that the `sha-<commit>` tag is visible on the package page).
- [ ] **Do NOT start a live master pipeline from zero during the 5 minutes.** The full live master pipeline takes **~7m37s** (build-and-test ~2m40s, then publish + deploy ~4m30s).
  - **Option A:** trigger the PR/merge **1–2 minutes before** the presentation starts so the run is already in progress or finished when P1 reaches the Actions tab.
  - **Option B:** show the **most recent completed master run** and explain it was just triggered for this demo. Reference commit **`34e53d46a`** (latest completed master run).
- [ ] Have the **backup video** ready: `docs/demo-backup.mp4` (Task 37). Use it if Wi-Fi/Actions is slow.
- [ ] Open these tabs beforehand:
  - GitHub Actions: CI Pipeline run and Security scans run
  - GHCR package page (`ghcr.io/yahyaprogrammation-eng/juice-shop`)
  - Discord `#devops-notif`
  - `docs/architecture.md` (rendered Mermaid diagram) or the architecture slide
  - Prometheus targets page + Grafana dashboard (if ready)
- [ ] Check screen sharing, audio, and browser zoom (readable from the back of the room).

## Timing table (hard limit 5:00)

| Time | Duration | Speaker | Section | What to show |
|---|---|---|---|---|
| 0:00–0:35 | 0:35 | P1 | Intro + architecture | `docs/architecture.md`, roles P1–P4, tools overview |
| 0:35–1:45 | 1:10 | P1 | Live CI view | GitHub Actions: `build-and-test` (Podman build, run on port 3000, curl test) and `security.yml` (Semgrep SAST + npm audit SCA, report-only) |
| 1:45–3:00 | 1:15 | P1 | Publish + deploy + Discord | `publish-image` → GHCR tags `1.0.0` + `sha-<commit>` (no `latest`); `deploy` → Minikube, `kubectl apply -f k8s/juice.yaml`, rollout, Service NodePort `30080`; Discord message with clickable link |
| 3:00–4:00 | 1:00 | P4 | Monitoring demo | Prometheus target + Grafana dashboard (Tasks 30–31) |
| 4:00–4:40 | 0:40 | P3 | Security summary | Semgrep + npm audit findings (expected Juice Shop vulnerabilities, report-only rule); Trivy/Gitleaks pending/when available |
| 4:40–5:00 | 0:20 | P1 | Conclusion | Automated flow recap + backup video mention |
| **Total** | **5:00** | | | **Hard stop at 5:00** |

> P2 is introduced during the intro and handles container questions in Q&A; there is no separate P2 speaking slot inside the 5:00.

## 0:00–0:35 — P1: Intro + architecture (0:35)

**Show:** `docs/architecture.md` (the Mermaid diagram).

**Say:**
- "This is our DevSecOps pipeline for OWASP Juice Shop. Four roles: P1 coordinates GitHub and the pipeline, P2 owns containers, P3 owns security scans and deployment support, and P4 owns Kubernetes and monitoring."
- "A Pull Request or a push to `master` triggers: build and test with Podman, security scans with Semgrep and npm audit, pinned image publishing to GHCR, deployment to Kubernetes with Minikube, Discord notifications, and Prometheus + Grafana monitoring."

**Cut if late:** skip the tool-by-tool explanation — the diagram already labels them.

## 0:35–1:45 — P1: Live CI view (1:10)

**Show:** GitHub Actions — CI Pipeline run and Security scans run.

**Say / point to:**
- **`build-and-test`** (`.github/workflows/ci.yml`):
  - Podman builds `juice-shop:1.0.0` from `container/Containerfile`.
  - Runs the container on port `3000`.
  - Waits and curls `http://localhost:3000` to verify the app responds.
  - On failure, dumps container logs with `podman logs juice`.
- **`security.yml`**:
  - `semgrep` (SAST): `semgrep scan --config auto`, report-only (`continue-on-error: true`), uploads `semgrep-report` (`semgrep.json`).
  - `npm-audit` (SCA): `npm audit` in `juice-shop/`, report-only (`continue-on-error: true`), uploads `npm-audit-report` (`npm-audit.json`).
- "Scans are report-only because Juice Shop intentionally contains vulnerabilities; making them blocking would keep the pipeline red."

**Tip:** if the live run is still in progress, show the completed logs from the most recent master run and point out the same steps.

## 1:45–3:00 — P1: Publish → GHCR, Deploy → Minikube, Discord (1:15)

**Show the GHCR package page** (`ghcr.io/yahyaprogrammation-eng/juice-shop`):
- `publish-image` runs only on a push to `master`, after `build-and-test`.
- Pushed tags: **`1.0.0`** and **`sha-<commit>`** — pinned tags only, **no `latest`**.
- Authenticates with the automatic `GITHUB_TOKEN`; `packages: write` is granted only to this job.

**Show the deploy job logs / Minikube:**
- `deploy` runs only on `refs/heads/master`: starts Minikube, builds `juice-shop:1.0.0` into Minikube, then runs `kubectl apply -f k8s/juice.yaml`.
- `k8s/juice.yaml`: Namespace `juice-shop`, Deployment with readiness/liveness probes and resource requests/limits, Service type `NodePort` on port `30080`.
- `kubectl rollout status deployment/juice-shop -n juice-shop` verifies the rollout.
- Optional: `kubectl get pods -n juice-shop -o wide` shows the pod `Running`/`Ready`.

**Show the Discord `#devops-notif` message:**
- The `notify` job depends on `build-and-test`, `deploy`, and `publish-image`, and runs with `if: always()`.
- It reports the overall status (CI Passed / CI Failed / Deploy Failed / Publish Failed) and includes a **clickable link** to the PR or commit.
- Point out the actor and open the link.

**Cut if late:** skip the GHCR detail; keep "1.0.0 + sha, no latest" and the Discord link.

## 3:00–4:00 — P4: Monitoring demo (1:00)

**Show:** Prometheus targets page and the Grafana dashboard.

**Say / point to:**
- Prometheus scrapes the Juice Shop app metrics; Grafana renders the demo dashboard.
- Walk through one or two panels (target health and a live app metric) — only what is actually visible.

**Blocker note (Tasks 30–31):**
- The monitoring stack (Prometheus + Grafana with Podman Compose) must be delivered by P4 before the rehearsal. If it is not ready at rehearsal:
  - Show the intended metrics plan and the flow in `docs/architecture.md` (app → Prometheus → Grafana).
  - Mark Tasks 30–31 as a blocker and show any available evidence (compose file or issue).
- Do not claim monitoring is live if it is not.

## 4:00–4:40 — P3: Security summary (0:40)

**Show:** Security scans run / downloaded report artifacts.

**Say / point to:**
- Semgrep SAST and npm audit SCA findings; Juice Shop has intentional vulnerabilities, so findings are expected.
- Team rule: scans stay report-only until the team agrees on the severity gate (see `docs/decisions.md`).
- Trivy (image scan) and Gitleaks (secret scan) are pending / added when available — state their status honestly.
- No secrets are stored in the repo; the Discord webhook is a GitHub Secret.

**Cut if late:** name Semgrep, npm audit, and the report-only rule; move on.

## 4:40–5:00 — P1: Conclusion (0:20)

**Say:**
- "To recap: a push or PR goes through build and test, security scanning, pinned image publishing to GHCR, deployment to Kubernetes with Minikube, Discord notification, and Prometheus/Grafana monitoring."
- "If the network or Actions is slow, the backup video (`docs/demo-backup.mp4`, Task 37) shows the same flow end-to-end."
- "Thank you — questions?"

**Hard stop at 5:00.**

## Backup plan

- **Actions / network fails:**
  - Play `docs/demo-backup.mp4` (Task 37) and show screenshots/logs of the completed master run.
  - Use the local logs/screenshots already open in tabs; do not wait for a new pipeline run.
- **Monitoring is not ready:**
  - Explain the Prometheus + Grafana setup plan and show the metrics flow in `docs/architecture.md`.
  - Flag Tasks 30–31 as a blocker instead of improvising.

## Rehearsal checklist (Task 38)

- [ ] **2 timed rehearsals** completed with the full team.
- [ ] **One speaker at a time**, with rehearsed hand-offs (P1 → P1 → P1 → P4 → P3 → P1).
- [ ] Every link opens on the demo machine: Actions runs, GHCR package, Discord message, architecture diagram, Prometheus/Grafana (if ready).
- [ ] Total runtime is **≤ 5:00** (hard limit); everyone knows what to cut in each section.
- [ ] Pre-demo setup checklist completed 10–15 minutes before the presentation.
- [ ] Backup video `docs/demo-backup.mp4` (Task 37) plays offline.
- [ ] Monitoring dependency (Tasks 30–31) confirmed ready, or the blocker note is prepared.
