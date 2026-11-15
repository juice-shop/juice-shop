#!/usr/bin/env bash
URL="http://127.0.0.1:3000"
ADMIN_PASS='Adm1n-Jsh!$ecure_2026_Kx9'
pass=0; fail=0
ok(){ echo "  [PASS] $1"; pass=$((pass+1)); }
no(){ echo "  [FAIL] $1"; fail=$((fail+1)); }
code(){ curl -s -o /dev/null -w "%{http_code}" "$@"; }

echo "== T07: admin123 відхиляється, новий пароль працює =="
c=$(code -X POST "$URL/rest/user/login" -H 'Content-Type: application/json' -d '{"email":"admin@juice-sh.op","password":"admin123"}')
[ "$c" = "401" ] && ok "admin123 -> 401" || no "admin123 -> $c"
LOGIN=$(curl -s -X POST "$URL/rest/user/login" -H 'Content-Type: application/json' -d "{\"email\":\"admin@juice-sh.op\",\"password\":\"$ADMIN_PASS\"}")
TOKEN=$(echo "$LOGIN" | grep -o '"token":"[^"]*"' | head -1 | sed 's/"token":"//;s/"//')
[ -n "$TOKEN" ] && ok "новий пароль -> вхід успішний (T03: хешування не зламало вхід)" || no "новий пароль не впустив"

echo "== T01: SQL-ін'єкція у вході більше не дає токен =="
c=$(code -X POST "$URL/rest/user/login" -H 'Content-Type: application/json' -d '{"email":"'"'"' OR 1=1--","password":"x"}')
[ "$c" = "401" ] && ok "' OR 1=1-- -> 401" || no "SQLi -> $c"

echo "== T05: зміна пароля без current відхиляється =="
c=$(code -G "$URL/rest/user/change-password" --data-urlencode "new=x1" --data-urlencode "repeat=x1" -H "Authorization: Bearer $TOKEN")
[ "$c" = "401" ] && ok "change-password без current -> 401" || no "change-password -> $c"

echo "== T02: токен зі старим вшитим ключем відхиляється =="
FORGED=$(node ../lab05_manual/forge.js 2>/dev/null | grep -o 'eyJ[A-Za-z0-9._-]*' | head -1)
if [ -n "$FORGED" ]; then c=$(code "$URL/api/Users" -H "Authorization: Bearer $FORGED"); [ "$c" = "401" ] && ok "старий підроблений токен -> 401" || no "підроблений токен -> $c"
else echo "  [SKIP] forge.js не дав токен"; fi

echo "== T06: скидання через секретне питання обмежено =="
hit=0; for i in $(seq 1 15); do c=$(code -G "$URL/rest/user/security-question" --data-urlencode "email=jim@juice-sh.op"); [ "$c" = "429" ] && hit=1 && break; done
[ "$hit" = "1" ] && ok "security-question -> 429" || no "429 не спрацював"

echo "== T04: вхід обмежено за частотою (останнім) =="
hit=0; for i in $(seq 1 25); do c=$(code -X POST "$URL/rest/user/login" -H 'Content-Type: application/json' -d '{"email":"admin@juice-sh.op","password":"wrong"}'); [ "$c" = "429" ] && hit=1 && break; done
[ "$hit" = "1" ] && ok "login -> 429" || no "429 не спрацював"

echo; echo "РАЗОМ: PASS=$pass FAIL=$fail"
