#!/usr/bin/env bash
# Автоматизований аналіз захищеності — етап 2 РГР (варіант 19).
# Запускати з кореня репозиторію juice-shop.
set -e
OUT="$(dirname "$0")"
echo "[1/3] SAST (Semgrep)"
semgrep --config "$OUT/semgrep-auth.yml" --json --quiet routes/ lib/ models/ server.ts > "$OUT/semgrep-report.json"
echo "[2/3] SCA (npm audit)"
npm audit --omit=dev --json > "$OUT/npm-audit.json" || true
echo "[3/3] Секрети (Gitleaks)"
gitleaks detect --source . --no-git --report-format json --report-path "$OUT/gitleaks-report.json" || true
echo "Готово. Звіти — у $OUT"
