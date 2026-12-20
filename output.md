\# Technical Exercise Output — OWASP Juice Shop



\## 1. Repository \& Application Details

\- \*\*Application:\*\* OWASP Juice Shop

\- \*\*Forked Repository:\*\* \[https://github.com/](https://github.com/)<npratik-gith>/juice-shop

\- \*\*Local Runtime:\*\* Docker Desktop (bound to localhost only)



\## 2. Steps Followed to Run the Application



1\. \*\*Forked the repository on GitHub:\*\*

&#x20;  Navigated to `\[https://github.com/juice-shop/juice-shop](https://github.com/juice-shop/juice-shop)` and clicked \*\*Fork\*\* to create a copy under my GitHub account.



2\. \*\*Verified Git installation locally:\*\*

&#x20;  ```bash

&#x20;  git --version

&#x20;  ```



3\. \*\*Cloned the forked repository to my machine:\*\*

&#x20;  ```bash

&#x20;  git clone https://github.com/<npratik-gith>/juice-shop.git

&#x20;  cd juice-shop

&#x20;  git remote -v

&#x20;  ```



4\. \*\*Built and ran the application using Docker Desktop:\*\*

&#x20;  ```bash

&#x20;  docker build -t my-juice-shop .

&#x20;  docker run --rm -p 127.0.0.1:3000:3000 --name juice-shop my-juice-shop

&#x20;  ```

&#x20;  \*(Bound explicitly to `127.0.0.1` so the intentionally vulnerable app is only reachable from my local machine.)\*



5\. \*\*Verified the running application:\*\*

&#x20;  Opened `http://localhost:3000` in a browser and confirmed the OWASP Juice Shop storefront loaded successfully.



\## 3. Homepage Screenshot



!\[OWASP Juice Shop Homepage](docs/images/homepage.png)

## 4. Branch Protection & Direct-Commit Analysis

### 4.1 Is there anything wrong with committing directly to `master`?
Yes. Direct commits to the default branch bypass peer review (the four-eyes principle), skip automated CI/CD tests, and bypass security checks (SAST, SCA, and secret scanning). This increases the risk of breaking production code, introducing vulnerabilities, leaking secrets into Git history, accidentally overwriting work via force pushes, and failing change-management expectations under frameworks such as SOC 2, ISO 27001, or PCI-DSS.

### 4.2 How would you prevent direct commits to `master`?
- Enforce **GitHub Repository Rulesets** (or classic **Branch Protection Rules**) on `master`:
  - Require a Pull Request before merging (typically 1–2 approving reviews, dismissing stale approvals on new commits, and `CODEOWNERS` sign-off on critical paths).
  - Require passing CI and security status checks (tests, SAST, SCA, secret scanning) prior to merge.
  - Restrict branch deletions and block force pushes.
  - Apply rules to administrators as well (no routine bypasses) and optionally require signed commits.
- Layer on **Secret Scanning with push protection** and local pre-commit hooks (such as `gitleaks`) as defense in depth.

### 4.3 Repository Settings Changes Made
Enabled an active **Branch Ruleset (`protect-master`)** targeting the default branch (`master`) with:
- Restrict deletions: **Enabled**
- Block force pushes: **Enabled**
- Require a pull request before merging: **Enabled**
- Bypass list: **Empty** (enforced for repository admins too)
- Required approvals: **`0` for this solo-maintainer demo** *(GitHub blocks self-approval; in a team/production repo, this would typically be set to `1–2` alongside required CI/security status checks and `CODEOWNERS` reviews).*

*(Adjust the bullet wording above if you used classic Branch Protection Rules instead of a Ruleset, or if you also turned on Secret Scanning / Push Protection.)*

![GitHub Branch Protection Settings](docs/images/branch-protection.png)

#### Verification: Direct Push Rejected
After enabling the ruleset, attempting an empty test commit push directly to `master` was rejected by GitHub.

![Rejected Direct Push to master](docs/images/direct-push-blocked.png)

