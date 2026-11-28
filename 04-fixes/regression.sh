#!/usr/bin/env bash
# Обгортка над регресійними тестами (Node.js test runner, node:test).
# Перед запуском перезапустіть застосунок: ліміти частоти зберігаються в пам'яті процесу.
#   docker compose restart juice-shop && bash 04-fixes/regression.sh
cd "$(dirname "$0")/.." && exec node --test --test-concurrency=1 --test-reporter=spec 04-fixes/regression.test.mjs
