# Containers (P2)

## Overview
This document describes the container setup for OWASP Juice Shop.

## Tools
- Podman (container engine)
- podman-compose (compose provider)
- Trivy (image scanning, phase 3)
- Gitleaks (secret scanning, phase 3)

## Image
- Name: `juice-shop`
- Tag: `1.0.0`
- Base images pinned by digest:
  - `node:24@sha256:fcfa96f5...`
  - `gcr.io/distroless/nodejs24-debian13@sha256:769fd2d2...`
- Port: `3000`

## Build
\`\`\`bash
podman build -t juice-shop:1.0.0 -f container/Containerfile juice-shop/
\`\`\`

## Run with compose
\`\`\`bash
podman-compose -f container/compose.yml up -d
podman-compose -f container/compose.yml down
\`\`\`

## Why digest?
Digests pin the exact base image version. Tags like `node:24` can change over time, causing non-reproducible builds. Digests guarantee the same image every time.

## Why Podman?
Podman is daemonless and rootless, which is more secure than Docker.

## Kubernetes
The initial Kubernetes YAML was generated with `podman kube generate` and given to P4.
