// Регресійні тести етапу 4 РГР (варіант 19, профіль «автентифікація»).
// Запуск (сервер щойно перезапущено, бо ліміти частоти зберігаються в пам'яті):
//   node --test --test-concurrency=1 04-fixes/regression.test.mjs
// Змінні середовища: BASE_URL (типово http://127.0.0.1:3000), MAIL_OUTBOX (шлях до logs/mail-outbox.jsonl
// застосунку; якщо файлу немає — читається через `docker compose exec`).
//
// Кожен тест ПОВТОРЮЄ ЕКСПЛОЙТ з етапу 3 і перевіряє не лише код відповіді, а й те, що атака
// не мала ефекту (пароль не змінився, токен не дає доступу, ключ ліміту не обходиться тощо).
// Тести виконуються послідовно: перевірки лімітів частоти (T04, T06-XFF) стоять останніми.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { execSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:3000'
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const ADMIN = { email: 'admin@juice-sh.op', password: 'Adm1n-Jsh!$ecure_2026_Kx9' }
const RUN = crypto.randomBytes(4).toString('hex') // унікальні e-mail для кожного прогону

// ---------- допоміжні функції ----------
async function login (email, password, headers = {}) {
  const res = await fetch(`${BASE}/rest/user/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify({ email, password })
  })
  const text = await res.text()
  let token
  try { token = JSON.parse(text).authentication?.token } catch {}
  return { status: res.status, token, text }
}

async function register (email, password, answer) {
  const res = await fetch(`${BASE}/api/Users`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password, passwordRepeat: password })
  })
  assert.equal(res.status, 201, 'реєстрація тестового користувача')
  const { data } = await res.json()
  const sa = await fetch(`${BASE}/api/SecurityAnswers`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ UserId: data.id, answer, SecurityQuestionId: 1 })
  })
  assert.equal(sa.status, 201, 'збереження відповіді на секретне питання')
  return data
}

async function resetPassword (body, headers = {}) {
  const res = await fetch(`${BASE}/rest/user/reset-password`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body)
  })
  return { status: res.status, text: await res.text() }
}

const payloadOf = (jwt) => JSON.parse(Buffer.from(jwt.split('.')[1], 'base64url').toString('utf8'))
const b64u = (obj) => Buffer.from(JSON.stringify(obj)).toString('base64url')

function signRS256 (payload, privateKeyPem) {
  const input = `${b64u({ alg: 'RS256', typ: 'JWT' })}.${b64u(payload)}`
  return `${input}.${crypto.sign('RSA-SHA256', Buffer.from(input), privateKeyPem).toString('base64url')}`
}

// Старий (скомпрометований) приватний ключ Juice Shop береться з експлойту етапу 3, а не дублюється тут.
function oldLeakedKey () {
  const src = fs.readFileSync(path.join(ROOT, 'lab05_manual', 'forge.js'), 'utf8')
  const m = src.match(/'(-----BEGIN RSA PRIVATE KEY-----[^']+-----END RSA PRIVATE KEY-----)'/)
  assert.ok(m, 'ключ знайдено в lab05_manual/forge.js')
  return m[1].replace(/\\r\\n/g, '\r\n')
}

function readOutbox () {
  const file = process.env.MAIL_OUTBOX ?? path.join(ROOT, 'logs', 'mail-outbox.jsonl')
  const raw = fs.existsSync(file)
    ? fs.readFileSync(file, 'utf8')
    : execSync('docker compose exec -T juice-shop cat logs/mail-outbox.jsonl', { cwd: ROOT, encoding: 'utf8' })
  return raw.trim().split('\n').filter(Boolean).map((l) => JSON.parse(l))
}

const randomIp = () => `203.0.113.${1 + Math.floor(Math.random() * 250)}`

// ---------- спільний стан ----------
let adminToken
const alice = { email: `alice.${RUN}@test.local`, password: 'Same-Passw0rd!', answer: 'Blue' }
const bob = { email: `bob.${RUN}@test.local`, password: 'Same-Passw0rd!', answer: 'Green' }

test('Базова перевірка: адміністратор входить новим паролем, вхід не зламано', async () => {
  const r = await login(ADMIN.email, ADMIN.password)
  assert.equal(r.status, 200)
  assert.ok(r.token)
  adminToken = r.token
  const users = await fetch(`${BASE}/api/Users`, { headers: { Authorization: `Bearer ${adminToken}` } })
  assert.equal(users.status, 200, 'легітимний токен приймається')
})

test('T07: типовий пароль admin123 більше не працює', async () => {
  const r = await login(ADMIN.email, 'admin123')
  assert.equal(r.status, 401)
  assert.equal(r.token, undefined)
})

test("T01: SQL-ін'єкція у формі входу не дає токена", async () => {
  for (const email of ["' OR 1=1--", `${ADMIN.email}'--`]) {
    const r = await login(email, 'x')
    assert.equal(r.status, 401, `payload ${email}`)
    assert.equal(r.token, undefined, `payload ${email}: токен не видано`)
  }
})

test('T02: токени, підписані старим вшитим ключем або без підпису, відхиляються', async () => {
  const claims = { data: { id: 1, email: 'attacker@evil.test', role: 'admin' }, iat: Math.floor(Date.now() / 1000) }
  const forgedOldKey = signRS256(claims, oldLeakedKey())
  const algNone = `${b64u({ alg: 'none', typ: 'JWT' })}.${b64u(claims)}.`
  const publicKey = fs.readFileSync(path.join(ROOT, 'encryptionkeys', 'jwt.pub'), 'utf8')
  const hsInput = `${b64u({ alg: 'HS256', typ: 'JWT' })}.${b64u(claims)}`
  const hsWithPublicKey = `${hsInput}.${crypto.createHmac('sha256', publicKey).update(hsInput).digest('base64url')}`

  const noToken = await fetch(`${BASE}/api/Users`)
  assert.equal(noToken.status, 401, 'без токена — 401')
  for (const [name, token] of [['старий ключ (етап 3)', forgedOldKey], ['alg=none', algNone], ['HS256 з публічним ключем', hsWithPublicKey]]) {
    const res = await fetch(`${BASE}/api/Users`, { headers: { Authorization: `Bearer ${token}` } })
    assert.equal(res.status, 401, name)
  }
})

test('T03: паролі зберігаються scrypt-хешем з індивідуальною сіллю', async () => {
  await register(alice.email, alice.password, alice.answer)
  await register(bob.email, bob.password, bob.answer)
  const a = await login(alice.email, alice.password)
  const b = await login(bob.email, bob.password)
  assert.equal(a.status, 200)
  assert.equal(b.status, 200)
  const ha = payloadOf(a.token).data.password
  const hb = payloadOf(b.token).data.password
  assert.match(ha, /^scrypt\$17\$8\$1\$[A-Za-z0-9+/=]+\$[A-Za-z0-9+/=]+$/, 'формат scrypt$N$r$p$salt$hash')
  assert.notEqual(ha, hb, 'однаковий пароль дає різні хеші (сіль)')
  assert.notEqual(ha, crypto.createHash('md5').update(alice.password).digest('hex'), 'не MD5')
  // Хеш адміністратора — не відомий MD5('admin123') з етапу 3 і не швидкий HMAC
  const adminHash = payloadOf(adminToken).data.password
  assert.notEqual(adminHash, '0192023a7bbd73250516f069df18b500')
  assert.match(adminHash, /^scrypt\$/)
})

test('T05: зміна пароля без поточного або з неправильним поточним не відбувається', async () => {
  const { token } = await login(alice.email, alice.password)
  const noCurrent = await fetch(`${BASE}/rest/user/change-password?new=hacked123&repeat=hacked123`, { headers: { Authorization: `Bearer ${token}` } })
  assert.equal(noCurrent.status, 401, 'без current — 401')
  const wrongCurrent = await fetch(`${BASE}/rest/user/change-password?current=wrong&new=hacked123&repeat=hacked123`, { headers: { Authorization: `Bearer ${token}` } })
  assert.equal(wrongCurrent.status, 401, 'неправильний current — 401')
  assert.equal((await login(alice.email, 'hacked123')).status, 401, 'новий пароль атакувальника не діє')
  assert.equal((await login(alice.email, alice.password)).status, 200, 'старий пароль діє')
})

test('T06: експлойт із відповіддю Samuel більше не скидає пароль jim', async () => {
  const q = await fetch(`${BASE}/rest/user/security-question?email=jim@juice-sh.op`)
  assert.equal(q.status, 200)
  const exploit = await resetPassword({ email: 'jim@juice-sh.op', answer: 'Samuel', new: 'pwned123', repeat: 'pwned123' })
  assert.equal(exploit.status, 401, 'точне повторення запиту з етапу 3')
  const guessedToken = await resetPassword({ email: 'jim@juice-sh.op', answer: 'Samuel', new: 'pwned123', repeat: 'pwned123', token: crypto.randomBytes(32).toString('base64url') })
  assert.equal(guessedToken.status, 401, 'вигаданий токен відхиляється')
  assert.equal((await login('jim@juice-sh.op', 'pwned123')).status, 401, 'пароль jim не змінено')
})

test('T06: легітимне скидання працює лише з одноразовим токеном з листа', async () => {
  const req = await fetch(`${BASE}/rest/user/reset-password/request`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: bob.email })
  })
  assert.equal(req.status, 200)
  const knownText = await req.text()
  const unknown = await fetch(`${BASE}/rest/user/reset-password/request`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: `nobody.${RUN}@test.local` })
  })
  assert.equal(await unknown.text(), knownText, 'однакова відповідь для неіснуючого e-mail')
  const mail = readOutbox().filter((m) => m.to === bob.email).at(-1)
  assert.ok(mail?.token, 'лист із токеном надіслано')
  const ok = await resetPassword({ email: bob.email, answer: bob.answer, new: 'New-Passw0rd!', repeat: 'New-Passw0rd!', token: mail.token })
  assert.equal(ok.status, 200, 'скидання з токеном і правильною відповіддю')
  assert.equal((await login(bob.email, 'New-Passw0rd!')).status, 200, 'новий пароль діє')
  const replay = await resetPassword({ email: bob.email, answer: bob.answer, new: 'Again-Passw0rd!', repeat: 'Again-Passw0rd!', token: mail.token })
  assert.equal(replay.status, 401, 'повторне використання токена заборонене')
})

test('T04: ліміт на обліковий запис — 6-та невдала спроба для одного e-mail отримує 429', async () => {
  const carol = { email: `carol.${RUN}@test.local`, password: 'Carol-Passw0rd!' }
  await register(carol.email, carol.password, 'Red')
  const codes = []
  for (let i = 0; i < 6; i++) codes.push((await login(carol.email, `wrong-${i}`)).status)
  assert.deepEqual(codes.slice(0, 5), [401, 401, 401, 401, 401])
  assert.equal(codes[5], 429)
})

test('T04: підміна X-Forwarded-For не обходить ліміт входу за IP', async () => {
  let blockedAt = 0
  for (let i = 1; i <= 25; i++) {
    // кожна спроба — новий «IP» і новий e-mail, тож спрацювати може лише ліміт за реальною адресою клієнта
    const r = await login(`victim${i}.${RUN}@test.local`, 'guess', { 'X-Forwarded-For': randomIp() })
    if (r.status === 429) { blockedAt = i; break }
    assert.equal(r.status, 401)
  }
  assert.ok(blockedAt > 0 && blockedAt <= 20, `429 отримано на спробі ${blockedAt}`)
})

test('T06: підміна X-Forwarded-For не обходить ліміт скидання пароля', async () => {
  let blockedAt = 0
  for (let i = 1; i <= 15; i++) {
    const r = await resetPassword({ email: `victim${i}.${RUN}@test.local`, answer: 'x', new: 'p', repeat: 'p' }, { 'X-Forwarded-For': randomIp() })
    if (r.status === 429) { blockedAt = i; break }
  }
  assert.ok(blockedAt > 0 && blockedAt <= 10, `429 отримано на спробі ${blockedAt}`)
})
