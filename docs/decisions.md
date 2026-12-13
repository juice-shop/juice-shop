# Architecture Decision Records (ADRs)

Every important project decision is recorded here. New decisions are appended as new rows.

| # | Decision | Why | Who |
|---|---|---|---|
| 1 | Protect `master` branch | Prevent direct pushes, enforce code review | P1 |
| 2 | Restructure repo (move code to `juice-shop/`) | Separate app code from DevSecOps configs | P1 & P2 |
| 3 | Use GitHub Projects (Kanban) | Visual tracking of tasks | P1 |
| 4 | Security scans report-only | Juice Shop has intentional vulnerabilities, blocking would fail pipeline | P3 |
