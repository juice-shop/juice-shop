# Architecture Diagram

The diagram below shows the full DevSecOps workflow: from a developer pushing
code to the final monitoring dashboards.

```mermaid
graph TD
    subgraph DEV["Developers"]
        P1["P1 - Chief and Pipeline"]
        P2["P2 - Containers"]
        P3["P3 - Security and Deploy"]
        P4["P4 - Kubernetes and Monitoring"]
    end

    P1 --> PUSH["Push Code"]
    P2 --> PUSH
    P3 --> PUSH
    P4 --> PUSH
    PUSH --> PR["GitHub Pull Request"]

    subgraph CI["GitHub Actions - CI Pipeline"]
        BUILD["Podman: Build Image"]
        SAST["Semgrep: Code Scan"]
        SCA["npm audit: Dependencies"]
        TRIVY["Trivy: Container Scan"]
        TEST["Test App: curl :3000"]
        GATE{"All checks pass?"}
        BUILD --> TRIVY
        BUILD --> TEST
        SAST --> GATE
        SCA --> GATE
        TRIVY --> GATE
        TEST --> GATE
    end

    PR --> BUILD
    PR --> SAST
    PR --> SCA

    GATE -->|"always"| NOTIFY["Discord Notification"]
    GATE -->|"merge to master"| DEPLOY["Deploy to Kubernetes"]
    DEPLOY --> K8S["Kubernetes - Minikube"]
    K8S --> APP["Juice Shop App :3000"]
    APP -->|"metrics"| PROM["Prometheus"]
    PROM --> GRAFANA["Grafana Dashboard"]

    classDef devFill fill:#e3f2fd,stroke:#1e88e5,color:#0d47a1;
    classDef ciFill fill:#fff3e0,stroke:#fb8c00,color:#e65100;
    classDef secFill fill:#fce4ec,stroke:#d81b60,color:#880e4f;
    classDef deployFill fill:#e8f5e9,stroke:#43a047,color:#1b5e20;
    classDef obsFill fill:#f3e5f5,stroke:#8e24aa,color:#4a148c;
    classDef notifyFill fill:#e0f7fa,stroke:#00acc1,color:#006064;

    class P1,P2,P3,P4 devFill;
    class PUSH,PR,NOTIFY notifyFill;
    class BUILD,TEST ciFill;
    class SAST,SCA,TRIVY,GATE secFill;
    class DEPLOY,K8S,APP deployFill;
    class PROM,GRAFANA obsFill;
```

## How the workflow works

1. **Developers (P1–P4)** each work on a branch, push their code, and open a
   **Pull Request** against `master`.
2. **GitHub Actions** starts the CI pipeline on the Pull Request:
   - **Podman** builds the Juice Shop image from `container/Containerfile`.
   - **Semgrep** scans the source code, **npm audit** checks dependencies, and
     **Trivy** scans the built container image.
   - The container is started and the app is tested with **curl** on port
     `3000`; if the check fails, the container logs are printed.
3. The **CI result (pass or fail)** is sent to **Discord**, with a link to the
   Pull Request or commit.
4. When the Pull Request is **merged to `master`**, the pipeline deploys the
   image to **Kubernetes (minikube)**.
5. Kubernetes runs the **Juice Shop** application on port `3000`.
6. **Prometheus** scrapes the app's metrics and **Grafana** renders them as
   dashboards for the demo.
