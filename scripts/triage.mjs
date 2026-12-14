// Usage: node scripts/triage.mjs snyk-before.json [web-findings.txt] [--no-nvd] > triage.csv
// web-findings.txt (optional): one web-only finding per line: <Snyk ID> <package> <version>
// Checks every finding against OSV.dev (GitHub advisories) and NVD, and adds Snyk, NVD and GitHub links.
// NVD allows about 5 requests per 30 seconds without a key, so the run pauses between CVEs. --no-nvd skips NVD.
import fs from 'node:fs'
import { execSync } from 'node:child_process'
import semver from 'semver'

const args = process.argv.slice(2)
const useNvd = !args.includes('--no-nvd')
const [scanFile, webFile] = args.filter(a => !a.startsWith('--'))
const snyk = JSON.parse(fs.readFileSync(scanFile, 'utf8'))

let tree = {}
try { tree = JSON.parse(execSync('npm ls --all --json', { maxBuffer: 1e9, stdio: ['ignore', 'pipe', 'ignore'] }).toString()) } catch (e) { tree = JSON.parse(e.stdout.toString()) }
const installed = {}
const walk = (deps) => {
  for (const [name, d] of Object.entries(deps || {})) {
    if (d.version) (installed[name] ??= new Set()).add(d.version); walk(d.dependencies)
  }
}
walk(tree.dependencies)

const rows = []
const seen = new Set()
for (const v of snyk.vulnerabilities || []) {
  const key = v.id + v.packageName + v.version
  if (seen.has(key)) continue; seen.add(key)
  rows.push({
    id: v.id,
    pkg: v.packageName,
    version: v.version,
    snykCvss: v.cvssScore ?? '',
    fixedIn: (v.fixedIn || []).join(' '),
    cve: (v.identifiers?.CVE || []).join(' '),
    range: (v.semver?.vulnerable || []).join(' || '),
    path: (v.from || []).join(' > '),
    scan: 'Local'
  })
}
if (webFile) {
  for (const line of fs.readFileSync(webFile, 'utf8').split('\n')) {
    const [id, pkg, version] = line.trim().split(/\s+/)
    if (!id || !pkg || !version) continue
    const local = rows.find(r => r.id === id && r.pkg === pkg)
    if (local) { local.scan = 'Both'; continue }
    rows.push({ id, pkg, version, snykCvss: '', fixedIn: '', cve: '', range: '', path: '', scan: 'Web only' })
  }
}

// OSV.dev: which published advisories affect a given package version
const osvCache = new Map()
async function osv (pkg, version) {
  const key = pkg + '@' + version
  if (!osvCache.has(key)) {
    osvCache.set(key, (async () => {
      try {
        const res = await fetch('https://api.osv.dev/v1/query', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ package: { name: pkg, ecosystem: 'npm' }, version })
        })
        if (!res.ok) return null
        return (await res.json()).vulns || []
      } catch { return null }
    })())
  }
  return osvCache.get(key)
}
const advisoryId = (v) => (v.aliases || []).find(a => a.startsWith('CVE-')) || v.id
const cvesOf = (vulns) => [...new Set(vulns.flatMap(v => (v.aliases || []).filter(a => a.startsWith('CVE-'))))]
const sevOf = (v) => v.database_specific?.severity || ''
const fixedOf = (vulns, pkg) => [...new Set(vulns.flatMap(v => (v.affected || [])
  .filter(a => a.package?.name === pkg).flatMap(a => (a.ranges || []).flatMap(r => (r.events || []).map(e => e.fixed).filter(Boolean)))))]

// NVD: CVSS base score per CVE (public API allows about 5 requests per 30 seconds without a key)
const nvdCache = new Map()
async function nvdScore (cve) {
  if (nvdCache.has(cve)) return nvdCache.get(cve)
  // eslint-disable-next-line promise/param-names
  await new Promise(r => setTimeout(r, 6500))
  let score = ''
  try {
    const res = await fetch('https://services.nvd.nist.gov/rest/json/cves/2.0?cveId=' + cve)
    if (res.ok) {
      const m = (await res.json()).vulnerabilities?.[0]?.cve?.metrics || {}
      const metric = (m.cvssMetricV40 || m.cvssMetricV31 || m.cvssMetricV30 || [])[0]
      if (metric) score = `${metric.cvssData.baseScore} ${metric.cvssData.baseSeverity}`
    }
  } catch {}
  nvdCache.set(cve, score)
  return score
}

const q = (s) => `"${String(s ?? '').replace(/"/g, '""')}"`
console.log(['ID', 'Package', 'Scanner version', 'Installed versions', 'Reported version installed?',
  'Snyk vulnerable range', 'Installed in Snyk range?', 'OSV advisories on reported version', 'OSV advisories on installed versions',
  'OSV fixed versions', 'Snyk CVSS', 'NVD score', 'Scan', 'First-pass verdict', 'Action',
  'Snyk link', 'NVD links', 'GitHub advisory links', 'Path'].join(','))

for (const r of rows) {
  const inst = [...(installed[r.pkg] || [])]
  const reportedInstalled = inst.includes(r.version) ? 'Yes' : 'No'
  const inRange = r.range ? (inst.some(i => semver.satisfies(i, r.range)) ? 'Yes' : 'No') : 'Check advisory'

  const onReported = await osv(r.pkg, r.version)
  const onInstalled = []
  let osvFailed = onReported === null
  for (const i of inst) { const v = await osv(r.pkg, i); if (v === null) osvFailed = true; else onInstalled.push(...v) }
  const instIds = [...new Set(onInstalled.map(v => `${advisoryId(v)} ${sevOf(v)}`.trim()))]
  const repIds = onReported ? [...new Set(onReported.map(v => `${advisoryId(v)} ${sevOf(v)}`.trim()))] : []
  const fixed = fixedOf(onInstalled.length ? onInstalled : onReported || [], r.pkg)

  const relevant = onInstalled.length ? onInstalled : onReported || []
  const cves = r.cve ? r.cve.split(' ') : cvesOf(relevant)
  const ghsas = [...new Set(relevant.flatMap(v => [v.id, ...(v.aliases || [])]).filter(a => a.startsWith('GHSA-')))]
  const snykLink = r.id.startsWith('SNYK-') ? 'https://security.snyk.io/vuln/' + r.id : ''
  const nvdLinks = cves.map(c => 'https://nvd.nist.gov/vuln/detail/' + c).join(' ')
  const ghLinks = ghsas.map(g => 'https://github.com/advisories/' + g).join(' ')
  let nvd = ''
  if (useNvd) {
    const scores = []
    for (const c of cves.slice(0, 5)) scores.push(`${c}: ${await nvdScore(c) || 'n/a'}`)
    nvd = scores.join('; ')
  }

  let verdict, action
  if (osvFailed) {
    verdict = 'Needs advisory check (OSV unreachable)'; action = 'Look up affected range in NVD, CVE.org or GitHub'
  } else if (inst.length === 0) {
    verdict = 'Likely false positive (package not installed)'; action = 'Ignore in .snyk with npm ls as evidence'
  } else if (instIds.length === 0) {
    verdict = 'False positive (no advisory affects installed version)'; action = 'Ignore in .snyk with npm ls and OSV as evidence'
  } else if (fixed.length) {
    verdict = 'True positive, fixable'; action = `Override to a fixed version (${fixed.join(' ')}) and test`
  } else {
    verdict = 'True positive, no fix'; action = 'Accept risk with expiry'
  }
  console.log([r.id, r.pkg, r.version, inst.join(' '), reportedInstalled, r.range, inRange, repIds.join('; '),
    instIds.join('; '), fixed.join(' '), r.snykCvss, nvd, r.scan, verdict, action, snykLink, nvdLinks, ghLinks, r.path].map(q).join(','))
}
