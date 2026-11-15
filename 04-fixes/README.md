# 04-fixes — усунення вразливостей автентифікації (варіант 19)

## Що виправлено

| ID  | Вразливість | Виправлення | Файл |
|-----|-------------|-------------|------|
| T01 | SQL-ін'єкція у вході (конкатенація рядка) | Параметризований запит (`bind`) | `routes/login.ts` |
| T02 | Захардкоджений приватний ключ JWT | Ключ читається з `JWT_PRIVATE_KEY_B64`; згенеровано нову пару, `encryptionkeys/jwt.pub` оновлено | `lib/insecurity.ts`, `encryptionkeys/jwt.pub` |
| T03 | Паролі хешуються MD5 без солі | HMAC-SHA256 із секретом `HASH_PEPPER` | `lib/insecurity.ts` |
| T04 | Немає обмеження частоти спроб входу | `rateLimit` 10 запитів / 5 хв на `/rest/user/login` | `server.ts` |
| T05 | Зміна пароля без поточного пароля | Поточний пароль обов'язковий | `routes/changePassword.ts` |
| T06 | Перебір секретних питань / обхід ліміту через `X-Forwarded-For` | `rateLimit` на `/rest/user/security-question`; для `/rest/user/reset-password` прибрано `keyGenerator`, `max: 10` | `server.ts` |
| T07 | Слабкий пароль адміністратора `admin123` | Замінено на стійкий пароль | `data/static/users.yml` |

Додатково: `docker-compose.yaml` передає секрети через `env_file: .env`; `.env` додано в `.gitignore`.

## Як застосувати

Створи `.env` з `04-fixes/.env.example` і впиши реальні `JWT_PRIVATE_KEY_B64` та `HASH_PEPPER`
(публічна частина ключа має бути в `encryptionkeys/jwt.pub`). Тести запускай із теки `04-fixes`.

```bash
cp 04-fixes/.env.example .env
docker compose down -v && docker compose up -d --build
cd 04-fixes && bash regression.sh
```

Очікуваний результат: `FAIL=0`. Ліміти частоти перевіряються останніми, бо після них
ендпоінти віддають 429 протягом 5 хвилин.
