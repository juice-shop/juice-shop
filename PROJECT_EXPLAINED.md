# DevSecOps Juice Shop: the project explained simply

## The idea

**OWASP Juice Shop** is a real web app that is *intentionally full of security holes*. Our teacher gave it to us.

We do **not** write or fix the app. We build the **automatic factory around it**.

Every time someone changes the code, the factory runs by itself:
it packages the app, checks it, scans it for security problems, runs it, watches it, and announces everything.

> Juice Shop is made to be attacked. Never expose it openly on the Internet (local, test cluster or pipeline only).

---

## The flow

```
Plan -> Code -> Build -> Test -> Scan -> Deploy -> Watch -> Announce
```

| # | Step | What happens | Tool |
|---|------|--------------|------|
| 1 | **Plan** | Tasks live on a board, one task per person | GitHub Issues + Projects |
| 2 | **Code** | Everything is stored online. Nobody pushes to `main`. Each person works on a branch, then opens a Pull Request reviewed by someone else | Git, GitHub |
| 3 | **Build** | The app is packed into a container (a sealed box with everything it needs) | Podman, Podman Compose |
| 4 | **Test** | Check that the app starts and responds | GitHub Actions |
| 5 | **Scan** | Look for security problems (see below) | Semgrep, Gitleaks, npm audit, Trivy |
| 6 | **Deploy** | The app runs on Kubernetes, which keeps it alive | Kubernetes, minikube, kubectl |
| 7 | **Watch** | Numbers about the app, shown as dashboards | Prometheus, Grafana |
| 8 | **Announce** | Every step posts a message: who, what, success or failure | Discord |

### What each security scan checks

- **Semgrep**: risky patterns in the code
- **Gitleaks**: leaked passwords, tokens or keys
- **npm audit**: libraries with known vulnerabilities
- **Trivy**: known vulnerabilities inside the container image

### What is a pipeline?

An **automatic to-do list** that runs by itself every time someone changes the code, like a pizza assembly line. If one step fails, the line stops and tells us in Discord.

---

## Tools count

### Core: 17 tools (the minimum)

| Phase | Tools |
|---|---|
| Plan | GitHub Issues, GitHub Projects |
| Code | Git, GitHub |
| Build | Podman, Podman Compose |
| CI | GitHub Actions |
| Security | Semgrep, Gitleaks, Trivy, npm audit |
| Deploy | Kubernetes, minikube, kubectl |
| Watch | Prometheus, Grafana |
| Communication | Discord |

### Bonus: 8 more tools (only after the core works)

OWASP ZAP, Terraform, Azure, Azure Container Apps, Azure Container Registry, Azure CLI, Buildah, Skopeo.

### Total: 25 tools

SonarQube was rejected because it does the same job as Semgrep and is heavy.

> More tools only helps if we can **explain** them. Finish the core first, then add bonus tools one by one.

---

## Roles (5 people)

| # | Role | Mission |
|---|---|---|
| 1 | Project chief, traceability, docs, presentation | Discord, task board, README/docs, slides, demo |
| 2 | Containers (Podman) | Containerfile, compose.yml, pinned image version |
| 3 | GitHub + pipeline | Repo, protected `main`, GitHub Actions, secrets, notifications |
| 4 | Security | Semgrep, Gitleaks, Trivy, npm audit, results report |
| 5 | Kubernetes + monitoring | Manifests, minikube, Prometheus/Grafana |

Rules: everyone has a partner, everyone presents their part, and **everyone can explain the whole project**.

---

## Team rules

- No direct push to `main`: one branch per task, one Pull Request reviewed by another person.
- Clear commit messages (example: `ci: add trivy scan`). Never `git push --force`.
- **No secrets in the repo** (it is public). Use GitHub Secrets only.
- **Never use the `latest` tag.** Pin exact versions (best: tag + digest).
- Every decision goes in `#décisions` and `docs/decisions.md`.
- Blocked for more than 30 minutes: ask in `#aide`.
- Team meeting of 15 minutes at least twice a week.

---

## Repo structure

```
README.md
.gitignore
container/          Containerfile, compose.yml
k8s/                Kubernetes manifests
.github/workflows/  GitHub Actions pipeline
docs/               decisions.md, securite.md, guides
juice-shop/         the Juice Shop source code
```

---

## Chief's checklist (Role 1)

### Week 1: clean restart

- [ ] Choose **one** repo and **one** owner. Send everyone the exact link.
- [ ] Ask the professor: presentation date and length, deliverables, is Kubernetes mandatory?
- [ ] Create the Discord server: `#github-feed`, `#pipeline`, `#décisions`, `#aide`
- [ ] Create the GitHub Projects board, with one issue per task and one owner per issue
- [ ] Make sure everyone accepted the invitation and can clone the repo

### During the project

- [ ] Keep `docs/decisions.md` and the README up to date (decision, why, who, when)
- [ ] Draw the architecture diagram
- [ ] Check that Discord shows commits, pipelines and deployments

### Before the presentation

- [ ] Slides ready
- [ ] Live demo (one push triggers everything) + backup video
- [ ] 2 timed rehearsals

---

## Final checklist

- [ ] Juice Shop runs with Podman (command and compose)
- [ ] Automatic pipeline on every Pull Request, no errors
- [ ] Automatic security scans + analyzed report
- [ ] App deployed on Kubernetes from the repo
- [ ] Monitoring visible in Grafana
- [ ] Discord shows clearly who did what
- [ ] Clean repo, no secrets, docs up to date
- [ ] Demo tested + backup video + 2 rehearsals
