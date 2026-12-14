# OWASP Juice Shop – Deployment Report

## 1. Objective

The objective of this exercise was to fork, clone and deploy the OWASP Juice Shop intentionally vulnerable web application locally.

## 2. Environment

- Operating System: macOS
- Source Code Repository: OWASP Juice Shop
- Version Control: Git
- Source Code Hosting: GitHub
- Runtime: Node.js
- Package Manager: npm
- Application Port: 3000

## 3. Deployment Steps Followed

1. Created/logged into my GitHub account.
2. Forked the official OWASP Juice Shop repository.
3. Installed Git on my local machine.
4. Cloned my forked repository to my Desktop.
5. Navigated to the cloned repository directory.
6. Installed the required Node.js dependencies using `npm install`.
7. Started the application using `npm start`.
8. Accessed the application through `http://localhost:3000`.
9. Verified that the Juice Shop homepage loaded successfully.

## 4. Commands Executed

```bash
git clone https://github.com/muhammedkashif1/juice-shop-SAST.git

cd juice-shop-SAST

npm install

npm start
```

## 5. Application Homepage Screenshot

![OWASP Juice Shop Homepage](screenshots/juice-shop-homepage.png)

## 6. Repository Security Settings

The following repository settings were configured:

- Enabled branch protection for the `master` branch.
- Required changes to be submitted through Pull Requests.
- Prevented direct commits to the protected branch.
- Enabled Pull Request review requirements if an independent reviewer was available.
- Required relevant status checks before merging, where configured.

## 7. Why Direct Commits to Master Were Prevented

Direct commits to the master branch can introduce unreviewed code changes into the main codebase.
This increases the risk of introducing bugs, security vulnerabilities and accidental changes.
To prevent this, branch protection rules were configured to enforce a Pull Request-based workflow.
This ensures that changes can be reviewed and validated before being merged into the master branch.

## 8. Conclusion

Successfully forked and cloned the OWASP Juice Shop repository and deployed the application locally.
The application homepage was verified, and repository protection settings were configured to encourage a secure and controlled development workflow.

GitHub Repository: https://github.com/muhammedkashif1/juice-shop-SAST
