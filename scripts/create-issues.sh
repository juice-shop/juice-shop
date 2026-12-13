#!/usr/bin/env bash
# Creates Phase 0 + Phase 1 issues (Tasks 1-15) from TASKS_IN_ORDER.md.
# Usage:
#   bash scripts/create-issues.sh --dry-run   # print commands, create nothing
#   bash scripts/create-issues.sh             # actually create issues
#
# Requires GitHub CLI (gh). On this machine it is installed on Windows at
# "C:\Program Files\GitHub CLI\gh.exe"; from WSL it is reachable via the path
# below. Override with: GH_BIN=/path/to/gh bash scripts/create-issues.sh

set -euo pipefail

REPO="${REPO:-yahyaprogrammation-eng/juice-shop}"
GH_BIN="${GH_BIN:-gh}"
# Fallback for this machine (WSL -> Windows gh.exe) when gh is not on PATH.
if ! command -v "$GH_BIN" >/dev/null 2>&1 && [[ -x "/mnt/c/Program Files/GitHub CLI/gh.exe" ]]; then
  GH_BIN="/mnt/c/Program Files/GitHub CLI/gh.exe"
fi
BODY="See TASKS_IN_ORDER.md for details."

DRY_RUN=0
if [[ "${1:-}" == "--dry-run" ]]; then
  DRY_RUN=1
fi

if ! command -v "$GH_BIN" >/dev/null 2>&1; then
  echo "ERROR: gh not found: $GH_BIN" >&2
  echo "Install GitHub CLI or set GH_BIN=/path/to/gh" >&2
  exit 1
fi

"$GH_BIN" --version >/dev/null

# Fetch existing titles once so the script is idempotent (safe to re-run).
existing=""
if [[ "$DRY_RUN" -eq 0 ]]; then
  existing="$("$GH_BIN" issue list --repo "$REPO" --state all --limit 500 \
    --json title --jq '.[].title')"
fi

create_issue() {
  local owner="$1" num="$2" title="$3" assignee="$4" note="${5:-}"
  local full="[$owner] Task $num: $title"
  local body="$BODY"
  if [[ -n "$note" ]]; then
    body="$BODY"$'\n\n'"$note"
  fi

  if [[ -n "$existing" ]] && grep -Fxq "$full" <<<"$existing"; then
    echo "SKIP (already exists): $full"
    return 0
  fi

  local args=(issue create --repo "$REPO" --title "$full" --body "$body")
  if [[ -n "$assignee" ]]; then
    args+=(--assignee "$assignee")
  fi

  if [[ "$DRY_RUN" -eq 1 ]]; then
    printf '%q ' "$GH_BIN" "${args[@]}"
    printf '\n'
  else
    echo "CREATE: $full"
    "$GH_BIN" "${args[@]}"
  fi
}

# ---- Phase 0 (Tasks 1-8, all P1, all assigned to @me) ----
create_issue P1 1  "Ask professor for presentation date, deliverables, and Kubernetes requirement" "@me"
create_issue P1 2  "Choose one repo and one owner, send the link to everyone" "@me"
create_issue P1 3  "Create the Discord server channels (#github-feed, #pipeline, #decisions, #aide)" "@me"
create_issue P1 4  "Invite all members to the repo" "@me"
create_issue P1 5  "Protect main: Pull Request + 1 review required" "@me" "Already completed in PR #1"
create_issue P1 6  "Create the GitHub Projects board with one issue per task" "@me"
create_issue P1 7  "Create the repo structure (container, k8s, .github/workflows, docs, README, .gitignore)" "@me" "Already completed in PR #1"
create_issue P1 8  "Connect the GitHub webhook to Discord" "@me"

# ---- Phase 1 (Tasks 9-15, owner P2, unassigned) ----
create_issue P2 9  "Install Podman and verify it works (podman --version)" ""
create_issue P2 10 "Build the image from the repo's code with container/Containerfile" ""
create_issue P2 11 "Pin both base images by digest (node and distroless)" ""
create_issue P2 12 "Write container/compose.yml and test up/down" ""
create_issue P2 13 "Tell the team the image name, tag and port in Discord" ""
create_issue P2 14 "Generate a starting Kubernetes YAML with podman kube generate" ""
create_issue P2 15 "Write docs/conteneurs.md and open a Pull Request" ""
