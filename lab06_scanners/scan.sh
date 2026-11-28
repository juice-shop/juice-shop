#!/usr/bin/env bash
# Автоматизований аналіз захищеності — етапи 2 і 4 РГР (варіант 19).
# Використання:  bash lab06_scanners/scan.sh <каталог-коду> <каталог-звітів>
#   до виправлень:    bash lab06_scanners/scan.sh ../juice-shop-upstream lab06_scanners/before
#   після виправлень: bash lab06_scanners/scan.sh .                      lab06_scanners/after
# Потрібні: semgrep >= 1.100, npm >= 10, gitleaks >= 8.28.
set -euo pipefail
SRC="$(cd "$1" && pwd)"
mkdir -p "$2"; OUT="$(cd "$2" && pwd)"
HERE="$(cd "$(dirname "$0")" && pwd)"

echo "[1/3] SAST — Semgrep: власні правила + стандартні набори спільноти"
( cd "$SRC" && semgrep scan --metrics=off --disable-version-check --json --quiet \
    --config "$HERE/semgrep-auth.yml" --config "$HERE/semgrep-rules" \
    routes/ lib/ models/ server.ts > "$OUT/semgrep.json" ) || true
semgrep --version > "$OUT/semgrep.version"

echo "[2/3] SCA — npm audit (робочі залежності)"
( cd "$SRC" && { [ -f package-lock.json ] || npm install --package-lock-only --ignore-scripts --no-audit --no-fund >/dev/null; } \
    && npm audit --omit=dev --json > "$OUT/npm-audit.json" ) || true

echo "[3/3] Секрети — Gitleaks (лише файли під контролем версій, без node_modules і збірки)"
TMP="$(mktemp -d)"
( cd "$SRC" && git ls-files -co --exclude-standard -z | xargs -0 -I{} cp --parents {} "$TMP" 2>/dev/null ) || true
( cd "$TMP" && gitleaks dir . --config "$HERE/gitleaks.toml" --report-format json --report-path "$OUT/gitleaks.json" --no-banner --exit-code 0 )
rm -rf "$TMP"
gitleaks version > "$OUT/gitleaks.version"

echo "Готово. Звіти — у $OUT"
