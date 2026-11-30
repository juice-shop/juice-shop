# Web Vulnerability Detection and Fixing

A university cybersecurity project. We deploy OWASP Juice Shop locally with Docker, scan it with Nmap and OWASP ZAP, pick one real vulnerability from the scan results, demonstrate it, fix it in the code, and retest to prove the fix works. We also write a runbook for handling the same vulnerability in production.

> ⚠️ Juice Shop is intentionally insecure. Run it only on your own machine. Never deploy it to a public server, and only scan `localhost`.

## Team

| Name | Student ID | Role |
|---|---|---|
| Amr Hosni | 200064 | Setup and scanning |
| Momen Amin | 241492 | Exploitation and evidence |
| Bashar Zain | 249625 | Fix and retest |
| Ahmed Ramadan | 245882 | Runbook, report and presentation |

Everyone runs the app on their own machine and should understand the whole vulnerability, not only their own part. Each of us will be asked about it in the discussion.

## Selected vulnerability

**To be confirmed after the scan (Day 2).** Candidates:

| Vulnerability | Code location | Fix idea |
|---|---|---|
| SQL Injection in login | `routes/login.ts` | Parameterized query |
| IDOR on shopping basket (one user can view another user's basket) | `routes/basket.ts` | Check the basket belongs to the logged-in user |

## What each person does

### Amr Hosni: Setup and scanning (Day 1)
- Build and run the app from source (see [Getting started](#getting-started)).
- Run Nmap against `localhost` and save the raw output.
- Run an OWASP ZAP baseline scan and save the HTML report.
- Put everything in `docs/evidence/scan/`.
- Share a short summary of the findings in the group so we can pick the vulnerability.

### Momen Amin: Exploitation and evidence (Day 2)
- With the team, pick the vulnerability from the scan results.
- Demonstrate it on the unmodified app using Burp Suite or the browser.
- Take clear "before" screenshots: the request, the response, and what data was exposed.
- Put them in `docs/evidence/before/` with short notes on the steps.

### Bashar Zain: Fix and retest (Day 3)
- Find the root cause in the source code and take a screenshot of the vulnerable code.
- Implement the fix on a branch: `git checkout -b fix/<vulnerability-name>`.
- Rebuild the image and repeat Momen's exact test to show it now fails.
- Take "after" screenshots (fixed code and the failed attack) and put them in `docs/evidence/after/`.
- Open a Pull Request with the fix.

### Ahmed Ramadan: Runbook, report and presentation (Day 4)
- Write the runbook in `docs/runbook.md`: what to do if this vulnerability were found in production (detection, containment, investigation, fix, verification).
- Put together the final report from everyone's evidence in `docs/report/`.
- Prepare the discussion slides.

### Everyone (Day 5)
- Run through the full demo together: scan results, exploit, fix, exploit failing on the patched version.
- Each person should be able to explain every step.

## Getting started

### Requirements
- [Docker Desktop](https://www.docker.com/products/docker-desktop) (running, showing "Engine running")
- [Git](https://git-scm.com/downloads)

### Build and run

We build from source, not from the ready-made Docker Hub image, so we can change the code for the fix.

```bash
git clone https://github.com/basharzin/juice-shop.git
cd juice-shop
docker build -t juice-shop-local .
docker run -d -p 3000:3000 --name juice-shop juice-shop-local
```

The first build takes a while. Then open http://localhost:3000.

### After changing the code

```bash
docker rm -f juice-shop
docker build -t juice-shop-local .
docker run -d -p 3000:3000 --name juice-shop juice-shop-local
```

### Stop the app

```bash
docker stop juice-shop
```

## Scan commands

```bash
# Nmap
nmap -sV -p 3000 localhost -oN docs/evidence/scan/nmap.txt

# OWASP ZAP baseline scan (passive), run from the project folder in Windows cmd
docker run --rm -v "%cd%":/zap/wrk:rw -t zaproxy/zap-stable zap-baseline.py -t http://host.docker.internal:3000 -r docs/evidence/scan/zap_report.html
```

## Folder structure

```
docs/
├── evidence/
│   ├── scan/      # Nmap and ZAP raw results (Amr)
│   ├── before/    # exploit screenshots before the fix (Momen)
│   └── after/     # fixed code and retest screenshots (Bashar)
├── runbook.md     # production response runbook (Ahmed)
└── report/        # final report (Ahmed)
```

## Credits and license

This project is built on [OWASP Juice Shop](https://github.com/juice-shop/juice-shop) by Bjoern Kimminich and the OWASP Juice Shop contributors, released under the [MIT License](LICENSE).
