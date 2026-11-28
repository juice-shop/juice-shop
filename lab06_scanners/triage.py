#!/usr/bin/env python3
"""Поштучний тріаж знахідок Semgrep, npm audit і Gitleaks (РГР, варіант 19).

Використання: python3 lab06_scanners/triage.py
Читає lab06_scanners/{before,after}/*.json і пише lab06_scanners/triage/*.csv та summary.json.
Рішення для кожної знахідки ухвалено вручну під час аналізу коду; тут вони записані як
правила «правило + файл (+ рядок) -> вердикт, обґрунтування», щоб тріаж був відтворюваним
і застосовувався однаково до звітів «до» і «після».

Вердикти: TP — істинна; FP — хибнопозитивна; TP-NR — істинна для залежності, але вразливий код
не досяжний у цьому застосунку (з обґрунтуванням). Профіль: AUTH — у межах профілю «автентифікація».
"""
import csv
import json
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'triage')
os.makedirs(OUT, exist_ok=True)


def load(phase, name):
    with open(os.path.join(HERE, phase, name), encoding='utf-8') as f:
        return json.load(f)


# ---------------------------------------------------------------- Semgrep
SEMGREP_RULES = [
    # (rule regex, path regex, verdict, profile, threat, rationale)
    (r'^(private-key|hardcoded-private-key)$', r'lib/insecurity\.ts', 'TP', 'AUTH', 'T02',
     'Приватний RSA-ключ підпису JWT записаний у коді; підтверджено підробкою токена (етап 3).'),
    (r'^weak-hash-md5$', r'lib/insecurity\.ts', 'TP', 'AUTH', 'T03',
     'hash() = MD5 без солі використовується для паролів у моделі User.'),
    (r'^password-stored-with-fast-hash$', r'models/user\.ts', 'TP', 'AUTH', 'T03',
     'Сеттер password зберігає результат швидкого хешу замість KDF із сіллю.'),
    (r'^(sqli-string-concatenation-login|express-sequelize-injection|tainted-sql-string|sequelize-raw-query)$', r'routes/login\.ts', 'TP', 'AUTH', 'T01',
     'req.body.email інтерполюється в SQL-запит входу; чотири правила описують одну ваду, підтверджено payload \' OR 1=1--.'),
    (r'^password-reset-without-token$', r'routes/resetPassword\.ts', 'TP', 'AUTH', 'T06',
     'user.update({password}) виконується лише після перевірки відповіді на секретне питання.'),
    (r'^express-trust-proxy-enabled$', r'server\.ts', 'TP', 'AUTH', 'T04/T06',
     "app.enable('trust proxy') робить req.ip керованим через X-Forwarded-For; ключ лімітів частоти підмінюється."),
    (r'^hardcoded-hmac-key$', r'lib/insecurity\.ts', 'TP', 'AUTH', 'T06 (залишк.)',
     'HMAC-ключ для відповідей на секретні питання/купонів вшито в код (рядок із ключем-константою) або взято з приватного ключа JWT; за витоку БД відповіді перебираються офлайн.'),
    (r'^hardcoded-jwt-secret$', r'lib/insecurity\.ts', 'TP', 'AUTH', '—',
     "denyAll() використовує секрет '' + Math.random(): не вшитий, але не криптостійкий; middleware лише забороняє доступ, ризик низький; замінено на crypto.randomBytes."),
    (r'^jwt-decode-without-verify$', r'lib/insecurity\.ts', 'FP', 'AUTH', '—',
     'decode() у 2fa.ts викликається лише в кон’юнкції security.verify(token) && security.decode(token), тобто після перевірки підпису.'),
    (r'^jwt-decode-without-verify$', r'routes/passkey\.ts', 'FP', 'AUTH', '—',
     'jws.decode() читає лише заголовок alg для відсіювання; payload береться з jwt.verify() у наступному рядку.'),
    (r'^jwt-decode-without-verify$', r'routes/verify\.ts', 'FP', 'AUTH', '—',
     'Код виявлення челенджів: після decode() викликається jwt.verify(); на автентифікацію не впливає.'),
    (r'^remote-property-injection$', r'routes/currentUser\.ts', 'TP', 'AUTH', 'T16',
     'Поля відповіді whoami обираються параметром fields без білого списку: ?fields=password повертає хеш пароля (CWE-200). Вплив знижено переходом на scrypt; рекомендовано білий список.'),
    (r'^generic-api-key$', r'routes/login\.ts', 'FP', 'AUTH', '—',
     'Рядок — еталонне значення для перевірки розв’язання челенджу (порівняння з введеним паролем), а не секрет системи.'),
    (r'^(sqli-string-concatenation-login|express-sequelize-injection|tainted-sql-string|sequelize-raw-query)$', r'routes/search\.ts', 'TP', '—', '—',
     'SQL-ін’єкція в пошуку товарів (параметр q); поза профілем автентифікації, винесено в рекомендації.'),
    (r'^express-res-sendfile$', r'routes/(fileServer|keyServer|logfileServer|quarantineServer)\.ts', 'TP', '—', '—',
     'Віддача файлів за іменем із запиту (навмисні челенджі обходу каталогів/розкриття файлів); поза профілем.'),
    (r'^express-check-directory-listing$', r'server\.ts', 'TP', '—', '—',
     'serveIndex відкриває перелік файлів каталогів (ftp, encryptionkeys, support/logs, quarantine); поза профілем, рекомендовано вимкнути.'),
    (r'^(unknown-value-in-redirect|express-open-redirect)$', r'routes/redirect\.ts', 'TP', '—', '—',
     'Відкрите перенаправлення через слабкий білий список URL; поза профілем.'),
    (r'^code-string-concat$', r'routes/userProfile\.ts', 'TP', '—', '—',
     'eval() рядка з ім’ям користувача (SSTI-челендж); поза профілем.'),
    (r'^unknown-value-with-script-tag$', r'routes/videoHandler\.ts', 'TP', '—', '—',
     'Субтитри вставляються в <script> без екранування (XSS-челендж); поза профілем.'),
    (r'^missing-template-string-indicator$', r'.*', 'FP', '—', '—',
     'Рядок у звичайних лапках містить ${...} як частину вкладеного шаблонного літерала або формату SSE/логів; інтерполяція працює правильно, вразливості немає.'),
    (r'^(detect-non-literal-fs-filename|path-join-resolve-traversal)$', r'lib/antiCheat\.ts', 'FP', '—', '—',
     'Шлях до файлу береться з внутрішнього переліку кодових фрагментів, а не з запиту.'),
    (r'^detect-non-literal-regexp$', r'lib/(codingChallenges|utils)\.ts', 'FP', '—', '—',
     'RegExp будується з ключів челенджів/конфігурації застосунку, недоступних користувачу; ReDoS через ввід неможливий.'),
    (r'^html-in-template-string$', r'.*', 'FP', '—', '—',
     'HTML формується з власної конфігурації застосунку (назва магазину, URL), а не з даних користувача.'),
    (r'^unsafe-formatstring$', r'server\.ts', 'FP', '—', '—',
     'console.error із конкатенацією імені внутрішньої функції запуску; дані користувача не потрапляють.'),
]


def semgrep_rows(phase):
    rows = []
    for r in load(phase, 'semgrep.json')['results']:
        rule = r['check_id'].split('.')[-1]
        path = r['path']
        for rx, px, verdict, prof, threat, why in SEMGREP_RULES:
            if re.search(rx, rule) and re.search(px, path):
                break
        else:
            raise SystemExit(f'Немає рішення тріажу для Semgrep {rule} {path}:{r["start"]["line"]}')
        cwe = r['extra'].get('metadata', {}).get('cwe', '')
        if isinstance(cwe, list):
            cwe = cwe[0] if cwe else ''
        cwe = re.sub(r':.*', '', str(cwe))
        rows.append(dict(tool='Semgrep', id=rule, location=f'{path}:{r["start"]["line"]}', severity=r['extra']['severity'],
                         cwe=cwe, verdict=verdict, profile=prof, threat=threat, rationale=why))
    return rows


# ---------------------------------------------------------------- npm audit
CVE = {  # перевірено за GitHub Advisory Database / NVD
    'GHSA-c7hr-j4mj-j2w6': 'CVE-2015-9235', 'GHSA-8cf7-32gw-wr33': 'CVE-2022-23539', 'GHSA-hjrf-2m68-5959': 'CVE-2022-23541',
    'GHSA-qwph-4952-7xr6': 'CVE-2022-23540', 'GHSA-6g6m-m6h5-w9gf': 'CVE-2020-15084', 'GHSA-gjcw-v447-2w7q': 'CVE-2016-1000223',
    'GHSA-869p-cjfg-cm3x': 'CVE-2025-65945', 'GHSA-xwcq-pm8m-c4vf': 'CVE-2023-46233', 'GHSA-87vv-r9j6-g5qv': 'CVE-2017-18214',
    'GHSA-446m-mv8f-q348': 'CVE-2022-31129', 'GHSA-8hfj-j24r-96c4': 'CVE-2022-24785', 'GHSA-fvqr-27wr-82fm': 'CVE-2018-3721',
    'GHSA-35jh-r3h4-6jhm': 'CVE-2021-23337', 'GHSA-4xc9-xhrj-v574': 'CVE-2018-16487', 'GHSA-jf85-cpcp-j695': 'CVE-2019-10744',
    'GHSA-7f5c-rpf4-86p8': 'CVE-2021-32822', 'GHSA-8g4m-cjm2-96wq': 'CVE-2021-23771',
}
BUILD_ONLY = 'Ланцюжок sqlite3 → node-gyp: пакет використовується лише під час збирання нативного модуля (npm install), у робочому процесі застосунку не завантажується; вразливий код недосяжний для зловмисника.'
NPM = {
    'jsonwebtoken': ('TP', 'AUTH', 'Пряма залежність, підписує і перевіряє токени сесії. Обхід перевірки підпису досяжний: на попередній версії роботи токен alg=none приймався (/api/Users → 200). Оновлено до 9.0.3.'),
    'express-jwt': ('TP', 'AUTH', 'Пряма залежність, middleware isAuthorized() без параметра algorithms; підтверджено прийняття alg=none. Оновлено до 8.5.1, algorithms: [\'RS256\'].'),
    'jws': ('TP', 'AUTH', 'Транзитивна (jsonwebtoken 0.4) і використовується напряму в verify()/decode(): алгоритм обирає токен. Оновлено до 4.0.1 з явним RS256.'),
    'jwa': ('TP', 'AUTH', 'Транзитивна залежність jws 0.2 (реалізація алгоритмів підпису); прибрана оновленням jsonwebtoken/jws.'),
    'base64url': ('TP', 'AUTH', 'Транзитивна залежність jws 0.2, розбирає сегменти JWT із запиту; прибрана оновленням.'),
    'moment': ('TP-NR', 'AUTH', 'Транзитивна залежність jsonwebtoken 0.4 (обчислення exp); ReDoS/обхід шляху потребують передавання користувацького рядка в moment()/moment.locale(), чого код не робить. Прибрана оновленням jsonwebtoken.'),
    'crypto-js': ('TP-NR', '—', 'Транзитивна (pdfkit): PBKDF2/генерація ключів використовується лише для шифрування PDF, яке застосунок не вмикає. Рекомендовано pdfkit ≥ 0.21.'),
    'pdfkit': ('TP-NR', '—', 'Пряма залежність, вразлива лише через crypto-js (див. вище); PDF-квитанції не шифруються.'),
    'lodash': ('TP', '—', 'Транзитивна (sanitize-html ≤ 2.17.7): забруднення прототипу/ін’єкція в template; поза профілем. Рекомендовано sanitize-html ≥ 2.18.2.'),
    'sanitize-html': ('TP', '—', 'Пряма залежність; навмисно стара версія для XSS-челенджів (обхід санітизації). Поза профілем автентифікації.'),
    'marsdb': ('TP', '—', 'Пряма залежність без виправлення (ін’єкція команд у самій БД); використовується для відгуків/замовлень. Поза профілем; рекомендовано замінити.'),
    'hbs': ('TP-NR', '—', 'Пряма залежність без виправлення; вада проявляється, якщо параметри шаблону беруться з запиту — шаблони рендеряться з серверними даними. Поза профілем.'),
    'notevil': ('TP', '—', 'Пряма залежність без виправлення (втеча з пісочниці) у B2B-замовленнях — навмисний RCE-челендж. Поза профілем.'),
    'file-type': ('TP', '—', 'Пряма залежність: нескінченний цикл на зламаному ASF у завантаженні файлів (DoS). Поза профілем; рекомендовано ≥ 22.3.0.'),
    'sequelize': ('TP-NR', '—', 'Вразливий лише через uuid; пропозиція npm «виправлення» — понизити до 3.30.0 — неприйнятна (несумісна версія ORM).'),
    'uuid': ('TP-NR', '—', 'Вада — у v3/v5/v6 з переданим buf; sequelize викликає лише v4 без buf, тому вразливий шлях недосяжний.'),
    'sqlite3': ('TP-NR', '—', BUILD_ONLY), 'tar': ('TP-NR', '—', BUILD_ONLY), 'node-gyp': ('TP-NR', '—', BUILD_ONLY),
    'make-fetch-happen': ('TP-NR', '—', BUILD_ONLY), 'cacache': ('TP-NR', '—', BUILD_ONLY),
    'http-proxy-agent': ('TP-NR', '—', BUILD_ONLY), '@tootallnate/once': ('TP-NR', '—', BUILD_ONLY),
}


def npm_rows(phase):
    rows = []
    for name, v in sorted(load(phase, 'npm-audit.json')['vulnerabilities'].items()):
        verdict, prof, why = NPM[name]
        advs = [x for x in v['via'] if isinstance(x, dict)]
        via = [x for x in v['via'] if isinstance(x, str)]
        ids = '; '.join(f"{a['url'].rsplit('/', 1)[-1]}{(' / ' + CVE[a['url'].rsplit('/', 1)[-1]]) if a['url'].rsplit('/', 1)[-1] in CVE else ''}" for a in advs)
        cwe = ', '.join(sorted({c for a in advs for c in (a.get('cwe') or [])}))
        rows.append(dict(tool='npm audit', id=f"{name}@{v['range']}", location=('пряма' if v['isDirect'] else 'транзитивна') + (f" (через {', '.join(via)})" if via else ''),
                         severity=v['severity'], cwe=cwe, advisories=ids or '—', verdict=verdict, profile=prof, threat=('T17' if prof == 'AUTH' else '—'), rationale=why))
    return rows


# ---------------------------------------------------------------- Gitleaks
GL = [
    (r'^lib/insecurity\.ts$', 'private-key', 'TP', 'AUTH', 'T02', 'Діючий приватний ключ підпису JWT у коді застосунку.'),
    (r'^(infrastructure/)?terraform/networking\.tf$', 'private-key', 'TP', 'AUTH', 'T02',
     'Той самий скомпрометований RSA-ключ Juice Shop у прикладі Terraform як TLS-ключ. Після ротації ключа JWT він більше нічого не підписує, але має вважатися відкликаним і не використовуватися.'),
    (r'^lab05_manual/forge\.js$', 'private-key', 'TP', 'AUTH', 'T02', 'Скомпрометований (вже відкликаний) ключ у скрипті-експлойті етапу 3 — свідомо збережений доказ; застосунок його не приймає (регресійний тест T02).'),
    (r'^04-fixes/fixes\.patch$', 'private-key', 'TP', 'AUTH', 'T02', 'Видалений рядок зі старим ключем у патчі виправлень (історія зміни); ключ відкликано ротацією, застосунок його не приймає.'),
    (r'^lab05_manual/verify_t02\.sh$', 'jwt', 'FP', 'AUTH', '—', 'Підроблений токен-доказ етапу 3; після ротації ключа недійсний (401).'),
    (r'^data/static/users\.yml$', 'generic-api-key', 'TP', 'AUTH', 'T07 (залишк.)',
     'Початкові облікові дані/секрет TOTP навчальних користувачів у файлі заповнення БД; для продуктивного середовища мають надходити з менеджера секретів.'),
    (r'^routes/login\.ts$', 'generic-api-key', 'FP', 'AUTH', '—', 'Еталонний рядок для перевірки челенджу, а не секрет системи.'),
    (r'^frontend/src/app/faucet/faucet\.component\.ts$', 'generic-api-key', 'FP', '—', '—', 'Публічна адреса смарт-контракту в мережі Ethereum, не секрет.'),
    (r'^frontend/src/app/manage-passkeys/passkey-providers\.ts$', 'generic-api-key', 'FP', '—', '—', 'Публічні AAGUID менеджерів паролів (ідентифікатори моделей автентифікаторів FIDO), не секрет.'),
    (r'^test/api/checkKeys\.test\.ts$', 'generic-api-key', 'FP', '—', '—', 'Тестові вектори челенджу «витік ключа гаманця»; синтетичні значення.'),
    (r'^test/api/helpers/passkey\.ts$', 'generic-api-key', 'FP', '—', '—', 'Детермінований seed тестового автентифікатора passkey.'),
    (r'^test/', 'jwt', 'FP', '—', '—', 'Синтетичний JWT у тесті (alg=none/HS256-підробки для тестів челенджів або фіктивні токени), не дійсний для жодної системи.'),
    (r'^test/', 'generic-api-key', 'FP', '—', '—', 'Тестові облікові дані/секрети TOTP навчальних користувачів, що повторюють дані заповнення БД; не секрети реальної системи.'),
    (r'^frontend/src/app/.*\.spec\.ts$', '.*', 'FP', '—', '—', 'Фіктивні дані в модульному тесті фронтенду (тестовий JWT/пароль).'),
]


def gitleaks_rows(phase):
    rows = []
    for x in load(phase, 'gitleaks.json'):
        for px, rx, verdict, prof, threat, why in GL:
            if re.search(px, x['File']) and re.search(rx, x['RuleID']):
                break
        else:
            raise SystemExit(f"Немає рішення тріажу для Gitleaks {x['RuleID']} {x['File']}")
        rows.append(dict(tool='Gitleaks', id=x['RuleID'], location=f"{x['File']}:{x['StartLine']}", severity='—', cwe='CWE-798',
                         verdict=verdict, profile=prof, threat=threat, rationale=why))
    return rows


def write(name, rows):
    if not rows:
        open(os.path.join(OUT, name), 'w').close()
        return
    with open(os.path.join(OUT, name), 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        w.writeheader()
        w.writerows(rows)


summary = {}
for phase in ('before', 'after'):
    s, n, g = semgrep_rows(phase), npm_rows(phase), gitleaks_rows(phase)
    write(f'semgrep-{phase}.csv', s)
    write(f'npm-audit-{phase}.csv', n)
    write(f'gitleaks-{phase}.csv', g)
    audit = load(phase, 'npm-audit.json')['metadata']['vulnerabilities']
    summary[phase] = {
        tool: {
            'total': len(rows),
            'TP': sum(r['verdict'] == 'TP' for r in rows),
            'TP-NR': sum(r['verdict'] == 'TP-NR' for r in rows),
            'FP': sum(r['verdict'] == 'FP' for r in rows),
            'auth_TP': sum(r['verdict'] in ('TP', 'TP-NR') and r['profile'] == 'AUTH' for r in rows),
        } for tool, rows in (('semgrep', s), ('npm_audit', n), ('gitleaks', g))
    }
    summary[phase]['npm_audit']['by_severity'] = audit
with open(os.path.join(OUT, 'summary.json'), 'w', encoding='utf-8') as f:
    json.dump(summary, f, ensure_ascii=False, indent=2)
print(json.dumps(summary, ensure_ascii=False, indent=1))
