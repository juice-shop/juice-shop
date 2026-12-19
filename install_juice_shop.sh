#!/usr/bin/env bash

set -euo pipefail

IMAGE="bkimminich/juice-shop:latest"
CONTAINER="juice-shop"
PORT=3000

echo "======================================"
echo " OWASP Juice Shop Docker Installation"
echo "======================================"

if ! command -v docker >/dev/null 2>&1; then
    echo "ERROR: Docker is not installed."
    exit 1
fi

if ! docker info >/dev/null 2>&1; then
    echo "ERROR: Docker is not running or accessible. Start Docker Desktop and try again."
    exit 1
fi

echo "[1/4] Downloading Juice Shop image..."
docker pull "$IMAGE"

echo "[2/4] Checking existing container..."
if docker container inspect "$CONTAINER" >/dev/null 2>&1; then
    echo "Removing existing container: $CONTAINER"
    docker rm -f "$CONTAINER"
fi

echo "[3/4] Starting Juice Shop..."
docker run --detach \
    --name "$CONTAINER" \
    --restart unless-stopped \
    --publish "127.0.0.1:${PORT}:3000" \
    "$IMAGE"

echo "[4/4] Verifying container..."
sleep 5

if docker ps --filter "name=^/${CONTAINER}$" --filter "status=running" -q | grep -q .; then
    echo "SUCCESS: Juice Shop is running."
else
    echo "ERROR: Juice Shop failed to start."
    docker logs "$CONTAINER"
    exit 1
fi

echo ""
echo "Open Juice Shop: http://localhost:${PORT}"
echo "The service is bound to localhost and is not exposed to your network."
echo ""
echo "Useful commands:"
echo "docker logs -f ${CONTAINER}"
echo "docker stop ${CONTAINER}"
echo "docker start ${CONTAINER}"
echo "docker restart ${CONTAINER}"
