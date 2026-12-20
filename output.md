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

