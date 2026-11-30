# Web Vulnerability Detection and Fixing

A university cybersecurity project. We deploy OWASP Juice Shop locally with Docker, scan it with Nmap and OWASP ZAP, and then each team member detects, demonstrates, fixes and retests three vulnerabilities in the source code. We also write a runbook for handling these issues in production.

> ⚠️ Juice Shop is intentionally insecure. Run it only on your own machine. Never deploy it to a public server, and only scan `localhost`.

## Team and vulnerabilities

Every core vulnerability is ⭐⭐⭐ or higher. Each member has one ⭐⭐⭐ with an easy fix, plus two ⭐⭐⭐/⭐⭐⭐⭐ with a medium fix, each from a different category. All twelve have a built-in coding challenge in Juice Shop, so the correct fix can always be checked.

### Bashar Zain (249625)

| # | Challenge | Stars | Category | Fix | Where the code is |
|---|---|---|---|---|---|
| 1 | Vulnerable Infrastructure | ⭐⭐⭐ | Vulnerable Components (outdated Docker image) | Easy | `infrastructure/docker-compose.yml` |
| 2 | User Credentials | ⭐⭐⭐⭐ | Injection (UNION SQL Injection in search) | Medium | `routes/search.ts` |
| 3 | API-only XSS | ⭐⭐⭐ | XSS (stored XSS through the API) | Medium | `frontend/src/app/search-result/search-result.component.ts` |

### Amr Hosni (200064)

| # | Challenge | Stars | Category | Fix | Where the code is |
|---|---|---|---|---|---|
| 4 | Admin Registration | ⭐⭐⭐ | Improper Input Validation (registering as admin) | Easy | `server.ts` |
| 5 | Access Log | ⭐⭐⭐⭐ | Sensitive Data Exposure (server access logs exposed) | Medium | `server.ts` |
| 6 | Forged Review | ⭐⭐⭐ | Broken Access Control (editing reviews as another user) | Medium | `routes/updateProductReviews.ts` |

### Momen Amin (241492)

| # | Challenge | Stars | Category | Fix | Where the code is |
|---|---|---|---|---|---|
| 7 | Login Jim | ⭐⭐⭐ | Injection (SQL Injection in login) | Easy | `routes/login.ts` |
| 8 | Allowlist Bypass | ⭐⭐⭐⭐ | Unvalidated Redirects (open redirect) | Medium | `lib/insecurity.ts` |
| 9 | Reset Bender's Password | ⭐⭐⭐⭐ | Broken Authentication (guessable security question) | Medium | `data/static/securityQuestions.yml` |

### Ahmed Ramadan (245882)

| # | Challenge | Stars | Category | Fix | Where the code is |
|---|---|---|---|---|---|
| 10 | Product Tampering | ⭐⭐⭐ | Broken Access Control (changing products without permission) | Easy | `server.ts` |
| 11 | NoSQL Manipulation | ⭐⭐⭐⭐ | Injection (NoSQL Injection in reviews) | Medium | `routes/updateProductReviews.ts` |
| 12 | Login Cloud Admin | ⭐⭐⭐⭐ | Sensitive Data Exposure (private key leaked in infrastructure code) | Medium | `terraform/networking.tf` |

### Optional bonus challenges

Harder, higher-star challenges for anyone who finishes their three and wants more. They are **not required**. If you do one, document it the same way as the others.

All of them are fixed by changing existing code. ✅ means Juice Shop also has a built-in coding challenge with the correct fix. Only one team challenge (🛠️) needs a fix designed from scratch.

| Member | Challenge | Stars | Category | Where the code is | |
|---|---|---|---|---|---|
| Bashar | Passkey Bypass | ⭐⭐⭐⭐⭐ | Broken Authentication | `routes/passkey.ts` | ✅ |
| Bashar | Reset Bjoern's Password | ⭐⭐⭐⭐⭐ | Broken Authentication (security answer findable online) | `data/static/securityQuestions.yml` | ✅ |
| Amr | Reset Morty's Password | ⭐⭐⭐⭐⭐ | Broken Anti-Automation (rate-limit bypass) | `server.ts` | ✅ |
| Amr | Reset Uvogin's Password | ⭐⭐⭐⭐ | Sensitive Data Exposure (security answer in public info) | `data/static/securityQuestions.yml` | ✅ |
| Momen | Passkey Hijack | ⭐⭐⭐⭐⭐ | Broken Access Control | `routes/passkey.ts` | ✅ |
| Momen | Blockchain Hype | ⭐⭐⭐⭐⭐ | Security through Obscurity (hidden page) | `frontend/src/app/app.routing.ts` | ✅ |
| Ahmed | GDPR Data Theft | ⭐⭐⭐⭐ | Sensitive Data Exposure (exporting another user's data) | `routes/dataExport.ts` | |
| Ahmed | Poison Null Byte | ⭐⭐⭐⭐ | Improper Input Validation (file type check bypass) | `routes/fileServer.ts` | |
| Anyone | Forged Signed JWT | ⭐⭐⭐⭐⭐⭐ | Vulnerable Components (JWT signature can be forged) | `lib/insecurity.ts` | 🛠️ |

The Pwning OWASP Juice Shop guide explains the attack for every challenge.

Line numbers may shift as we edit. Search the file for `vuln-code-snippet start` to find the exact block for each challenge.

## Steps for each vulnerability

1. **Detect:** find it through the scan results, Burp Suite or code review. Note how you found it.
2. **Demonstrate:** show it working on the unmodified app and take "before" screenshots.
3. **Root cause:** find the vulnerable code and take a screenshot.
4. **Fix:** change the code on your own branch.
5. **Retest:** rebuild, repeat the same test, and take "after" screenshots showing it no longer works.
6. **Document:** fill in your section of the report (template below).

### Helpful: built-in coding challenges

Juice Shop includes "coding challenges" for many of its vulnerabilities. Open the Score Board in the app, and challenges with a code icon `</>` show the vulnerable snippet and ask you to pick the right fix. All 12 core challenges have one. Stars show how hard the attack is, not how hard the fix is. Use them to understand the problem, but write and test the fix yourself, and make sure you can explain it in the discussion.

If you get stuck on the attack itself, the official guide [Pwning OWASP Juice Shop](https://pwning.owasp-juice.shop) has hints and step-by-step solutions for every challenge.

## Shared tasks

| Task | Owner |
|---|---|
| Nmap and OWASP ZAP scans, raw results in `docs/evidence/scan/` | Amr |
| Runbook (`docs/runbook.md`): detection, containment, investigation, fix, verification | Ahmed |
| Final report, combining everyone's sections | Bashar |
| Discussion slides | Momen |

## Getting started

### Requirements
- [Docker Desktop](https://www.docker.com/products/docker-desktop) (running, showing "Engine running")
- [Git](https://git-scm.com/downloads)

### Build and run

We build from source, not from the ready-made Docker Hub image, so we can change the code.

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

### Scan commands

```bash
# Nmap
nmap -sV -p 3000 localhost -oN docs/evidence/scan/nmap.txt

# OWASP ZAP baseline scan (passive), run from the project folder in Windows cmd
docker run --rm -v "%cd%":/zap/wrk:rw -t zaproxy/zap-stable zap-baseline.py -t http://host.docker.internal:3000 -r docs/evidence/scan/zap_report.html
```

## Git workflow

1. Create a branch for your area:
   ```bash
   git checkout -b fix/<your-name>
   ```
2. Commit each fix separately, e.g. `git commit -m "Fix SQL injection in login (#1)"`.
3. Push and open a Pull Request:
   ```bash
   git push origin fix/<your-name>
   ```

Amr and Ahmed both edit `server.ts` and `routes/updateProductReviews.ts`, in different places. Pull the latest `master` before opening your Pull Request to avoid conflicts.

## Report template (one per vulnerability)

```markdown
## #<number> <Vulnerability name>

- **Owner:**
- **Location:** endpoint and file
- **Severity:** Low / Medium / High / Critical
- **Impact on user data:**

### How we found it
### Evidence (before)
### Root cause
### Fix (code before and after)
### Verification (after)
```

## Folder structure

```
docs/
├── evidence/
│   ├── scan/        # Nmap and ZAP raw results
│   └── <name>/      # each member's before/after screenshots
├── fixes/           # one report file per vulnerability
├── runbook.md
└── report/          # final combined report
```

## Credits and license

This project is built on [OWASP Juice Shop](https://github.com/juice-shop/juice-shop) by Bjoern Kimminich and the OWASP Juice Shop contributors, released under the [MIT License](LICENSE).
