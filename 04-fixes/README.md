# 04-fixes — усунення вразливостей автентифікації (варіант 19)

Повний перелік змін відносно OWASP Juice Shop (upstream `c9f9922`) — у [`fixes.patch`](fixes.patch).

| ID  | Вразливість | Виправлення | Файли |
|-----|-------------|-------------|-------|
| T01 | SQL-ін'єкція у вході | Параметризований запит (`bind`), пошук лише за e-mail, пароль перевіряється окремо | `routes/login.ts` |
| T02 | Вшитий приватний ключ JWT; вразливі `jsonwebtoken 0.4`, `express-jwt 0.1.3`, `jws 0.2` (приймали `alg: none`) | Нова пара ключів, приватний — у `JWT_PRIVATE_KEY_B64`; `jsonwebtoken 9.0.3`, `express-jwt 8.5.1`, `jws 4.0.1`; алгоритм жорстко `RS256` | `lib/insecurity.ts`, `encryptionkeys/jwt.pub`, `package.json` |
| T03 | MD5 без солі | **scrypt** (N=2^17, r=8, p=1) з індивідуальною 16-байтною сіллю, порівняння `timingSafeEqual` | `lib/insecurity.ts`, `models/user.ts`, `routes/login.ts`, `routes/changePassword.ts`, `routes/2fa.ts` |
| T04 | Немає ліміту спроб входу | Невдалі входи: 20 / 5 хв на IP і 5 / 15 хв на обліковий запис; `trust proxy` вимкнено, тож `X-Forwarded-For` не змінює ключ ліміту | `server.ts` |
| T05 | Зміна пароля без поточного | Поточний пароль обов'язковий і перевіряється | `routes/changePassword.ts` |
| T06 | Скидання пароля лише за секретним питанням; обхід ліміту через `X-Forwarded-For` | Одноразовий токен скидання (32 байти, 15 хв, одноразовий, прив'язаний до e-mail), доставка через `logs/mail-outbox.jsonl` (імітація пошти); ліміти на IP і на обліковий запис; `trust proxy` вимкнено | `lib/passwordReset.ts`, `routes/resetPassword.ts`, `server.ts` |
| T07 | Пароль адміністратора `admin123` | Стійкий пароль | `data/static/users.yml` |
| — | Той самий скомпрометований ключ у прикладах Terraform | Ключ прибрано, читається з файлу | `terraform/networking.tf`, `infrastructure/terraform/networking.tf` |

Новий сценарій скидання пароля: `POST /rest/user/reset-password/request {email}` → лист із токеном →
`POST /rest/user/reset-password {email, answer, new, repeat, token}`.

## Запуск

```bash
cp 04-fixes/.env.example .env            # вписати JWT_PRIVATE_KEY_B64 і HASH_PEPPER
docker compose down -v && docker compose up -d --build
bash 04-fixes/regression.sh              # або: node --test --test-concurrency=1 04-fixes/regression.test.mjs
```

Тести (Node.js test runner) повторюють експлойти етапу 3 і перевіряють, що атака не мала ефекту:
11 тестів, очікувано `pass 11, fail 0`. Протокол на виправленій версії — `green-run.txt`;
ті самі тести на попередній здачі (коміт `9f10220`) — `red-run.txt` (7 із 11 падають: T02 alg=none,
T03, T04, T06, обхід через `X-Forwarded-For`).

Повторний прогін інструментів: `bash lab06_scanners/scan.sh . lab06_scanners/after`,
тріаж: `python3 lab06_scanners/triage.py`.
