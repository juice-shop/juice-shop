# Web Vulnerability Detection and Fixing

A university cybersecurity project. We deploy OWASP Juice Shop locally with Docker, scan it with Nmap and OWASP ZAP, and then each team member detects, demonstrates, fixes and retests three vulnerabilities in the source code. We also write a runbook for handling these issues in production.

> ⚠️ Juice Shop is intentionally insecure. Run it only on your own machine. Never deploy it to a public server, and only scan `localhost`.

## Team and vulnerabilities

### Bashar Zain (249625): Rate limiting, SQL injection and redirects

| # | Challenge | Stars | Vulnerability | Where the code is |
|---|---|---|---|---|
| 1 | Reset Morty's Password | ⭐⭐⭐⭐⭐ | Rate-limit bypass on password reset | `server.ts` |
| 2 | User Credentials | ⭐⭐⭐⭐ | UNION SQL Injection in product search | `routes/search.ts` |
| 3 | Allowlist Bypass | ⭐⭐⭐⭐ | Open redirect | `lib/insecurity.ts` |

### Amr Hosni (200064): Injection

| # | Challenge | Stars | Vulnerability | Where the code is |
|---|---|---|---|---|
| 4 | NoSQL Manipulation | ⭐⭐⭐⭐ | NoSQL Injection in product reviews | `routes/updateProductReviews.ts` |
| 5 | Forged Review | ⭐⭐⭐ | Editing reviews as another user | `routes/updateProductReviews.ts` |
| 6 | Login Bender | ⭐⭐⭐ | SQL Injection in login | `routes/login.ts` |

### Momen Amin (241492): Access control and logging

| # | Challenge | Stars | Vulnerability | Where the code is |
|---|---|---|---|---|
| 7 | Access Log | ⭐⭐⭐⭐ | Server access logs exposed | `server.ts` |
| 8 | Product Tampering | ⭐⭐⭐ | Changing products without permission | `server.ts` |
| 9 | Admin Section | ⭐⭐ | Admin page reachable by normal users | `frontend/src/app/app.routing.ts` |

### Ahmed Ramadan (245882): Authentication and XSS

| # | Challenge | Stars | Vulnerability | Where the code is |
|---|---|---|---|---|
| 10 | Admin Registration | ⭐⭐⭐ | Registering as admin (mass assignment) | `server.ts` |
| 11 | API-only XSS | ⭐⭐⭐ | Stored XSS through the API | `frontend/src/app/search-result/search-result.component.ts` |
| 12 | Password Strength | ⭐⭐ | Admin account uses a weak password, no password policy | `models/user.ts` |

### Optional bonus challenges

These are harder, higher-star challenges for anyone who finishes their three and wants more. They are **not required**. If you do one, document it the same way as the others.

| Member | Challenge | Stars | Vulnerability | Where the code is |
|---|---|---|---|---|
| Bashar | Forged Signed JWT | ⭐⭐⭐⭐⭐⭐ | JWT signature can be forged | `lib/insecurity.ts` |
| Bashar | Unsigned JWT | ⭐⭐⭐⭐⭐ | Server accepts tokens with no signature | `lib/insecurity.ts` |
| Bashar | Passkey Bypass | ⭐⭐⭐⭐⭐ | Passkey login without a valid signature | `routes/passkey.ts` |
| Amr | NoSQL Exfiltration | ⭐⭐⭐⭐⭐ | NoSQL Injection exposing all orders | `routes/trackOrder.ts` |
| Amr | Ephemeral Accountant | ⭐⭐⭐⭐ | SQL Injection logging in as a user that doesn't exist | `routes/login.ts` |
| Amr | Christmas Special | ⭐⭐⭐⭐ | SQL Injection to order a deleted product | `routes/search.ts` |
| Momen | Email Leak | ⭐⭐⭐⭐⭐ | User email leaked to other websites (JSONP) | `routes/currentUser.ts` |
| Momen | Passkey Hijack | ⭐⭐⭐⭐⭐ | Taking over another user's passkey | `routes/passkey.ts` |
| Momen | GDPR Data Theft | ⭐⭐⭐⭐ | Exporting another user's personal data | `routes/dataExport.ts` |
| Ahmed | Poison Null Byte | ⭐⭐⭐⭐ | File type check bypass in file downloads | `routes/fileServer.ts` |
| Ahmed | Forgotten Sales Backup | ⭐⭐⭐⭐ | Backup file downloadable from the server | `routes/fileServer.ts` |
| Ahmed | Expired Coupon | ⭐⭐⭐⭐ | Using an expired coupon by trusting the client's clock | `routes/order.ts` |

Some of these don't have a built-in coding challenge, so the fix is yours to design. The Pwning OWASP Juice Shop guide still explains each attack.

Line numbers may shift as we edit. Search the file for `vuln-code-snippet start` to find the exact block for each challenge.

## Steps for each vulnerability

1. **Detect:** find it through the scan results, Burp Suite or code review. Note how you found it.
2. **Demonstrate:** show it working on the unmodified app and take "before" screenshots.
3. **Root cause:** find the vulnerable code and take a screenshot.
4. **Fix:** change the code on your own branch.
5. **Retest:** rebuild, repeat the same test, and take "after" screenshots showing it no longer works.
6. **Document:** fill in your section of the report (template below).

### Helpful: built-in coding challenges

Juice Shop includes "coding challenges" for many of its vulnerabilities. Open the Score Board in the app, and challenges with a code icon `</>` show the vulnerable snippet and ask you to pick the right fix. All 12 challenges above have one. Stars show how hard the attack is, not how hard the fix is. Use them to understand the problem, but write and test the fix yourself, and make sure you can explain it in the discussion.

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

Bashar, Momen and Ahmed all edit `server.ts`, in different places. Pull the latest `master` before opening your Pull Request to avoid conflicts.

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
