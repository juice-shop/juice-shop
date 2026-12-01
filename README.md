# Web Vulnerability Detection and Fixing

A university cybersecurity project. We deploy OWASP Juice Shop locally with Docker, scan it with Nmap and OWASP ZAP, and then each team member detects, demonstrates, fixes and retests three vulnerabilities in the source code. We also write a runbook for handling these issues in production.

> ⚠️ Juice Shop is intentionally insecure. Run it only on your own machine. Never deploy it to a public server, and only scan `localhost`.

## Team and vulnerabilities

Per the requirement, **each member fixes one 3-star, one 4-star and one 5-star vulnerability**. All twelve are fixed by changing real application code, and none has a trivial one-line fix. Every challenge also has a built-in coding challenge in Juice Shop, so the correct fix can be checked.

### Bashar Zain (249625)

| Stars | Challenge | Category | Where the code is |
|---|---|---|---|
| ⭐⭐⭐ | API-only XSS | XSS | `frontend/src/app/search-result/search-result.component.ts` |
| ⭐⭐⭐⭐ | User Credentials (SQL Injection in search) — **done** | Injection | `routes/search.ts` |
| ⭐⭐⭐⭐⭐ | Passkey Bypass (login without a valid signature) | Broken Authentication | `routes/passkey.ts` |

### Amr Hosni (200064)

| Stars | Challenge | Category | Where the code is |
|---|---|---|---|
| ⭐⭐⭐ | Login Bender (SQL Injection in login) | Injection | `routes/login.ts` |
| ⭐⭐⭐⭐ | NoSQL Manipulation (NoSQL Injection in reviews) | Injection | `routes/updateProductReviews.ts` |
| ⭐⭐⭐⭐⭐ | Reset Morty's Password (rate-limit bypass) | Broken Anti-Automation | `server.ts` |

### Momen Amin (241492)

| Stars | Challenge | Category | Where the code is |
|---|---|---|---|
| ⭐⭐⭐ | Product Tampering (change a product without permission) | Broken Access Control | `server.ts` |
| ⭐⭐⭐⭐ | Access Log (server access logs exposed) | Sensitive Data Exposure | `server.ts` |
| ⭐⭐⭐⭐⭐ | Passkey Hijack (take over another user's passkey) | Broken Access Control | `routes/passkey.ts` |

### Ahmed Ramadan (245882)

| Stars | Challenge | Category | Where the code is |
|---|---|---|---|
| ⭐⭐⭐ | Admin Registration (register as admin — mass assignment) | Improper Input Validation | `server.ts` |
| ⭐⭐⭐⭐ | Allowlist Bypass (open redirect) | Unvalidated Redirects | `lib/insecurity.ts` |
| ⭐⭐⭐⭐⭐ | Blockchain Hype (hidden page protected only by obscurity) | Broken Access Control | `frontend/src/app/app.routing.ts` |

### Alternates (swap pool)

If anyone gets stuck on one of their three, they can swap it for an alternate **at the same star level** so the balance stays 3 / 4 / 5. All of these are code-fixable too.

**3-star alternates**

| Stars | Challenge | Category | Where the code is |
|---|---|---|---|
| ⭐⭐⭐ | Forged Review (edit a review as another user) | Broken Access Control | `routes/updateProductReviews.ts` |
| ⭐⭐⭐ | Database Schema (SQL Injection exposing table structure) | Injection | `routes/search.ts` |
| ⭐⭐⭐ | Login Jim (SQL Injection as a specific user) | Injection | `routes/login.ts` |

**4-star alternates**

| Stars | Challenge | Category | Where the code is |
|---|---|---|---|
| ⭐⭐⭐⭐ | Login Cloud Admin (private key leaked in infra code) | Sensitive Data Exposure | `terraform/networking.tf` |
| ⭐⭐⭐⭐ | Reset Bender's Password (guessable security question) | Broken Authentication | `data/static/securityQuestions.yml` |

**5-star alternates**

| Stars | Challenge | Category | Where the code is |
|---|---|---|---|
| ⭐⭐⭐⭐⭐ | Reset Bjoern's Password (answer findable online) | Broken Authentication | `data/static/securityQuestions.yml` |
| ⭐⭐⭐⭐⭐⭐ | Wallet Depletion (smart-contract flaw) | Miscellaneous | `contracts/*.sol` |

**If you are really stuck (easier, 1–2 star — last resort only)**

| Stars | Challenge | Category | Where the code is |
|---|---|---|---|
| ⭐⭐ | Admin Section (admin page open to normal users) | Broken Access Control | `frontend/src/app/app.routing.ts` |
| ⭐⭐ | Login Admin (SQL Injection in login) | Injection | `routes/login.ts` |
| ⭐ | Exposed Metrics (metrics endpoint open to everyone) | Sensitive Data Exposure | `server.ts` |

Stars show how hard the **attack** is. All fixes are in code. Line numbers shift as the files are edited, so search each file for `vuln-code-snippet start` to find the exact block.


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

**Shared files — pull the latest `master` before opening your Pull Request:** `server.ts` is edited by Amr, Momen and Ahmed; `routes/passkey.ts` by Bashar and Momen. Each works in a different function, so conflicts stay small.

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
