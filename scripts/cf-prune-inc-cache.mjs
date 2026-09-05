import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

const KEEP_BUILDS = 2

const env = process.argv.includes('--env')
  ? process.argv[process.argv.indexOf('--env') + 1]
  : undefined

function wrangler(args) {
  return execFileSync('npx', ['wrangler', ...args, ...(env ? ['--env', env] : [])], {
    encoding: 'utf8',
    shell: true,
  })
}

function readNamespaceId() {
  const raw = readFileSync(path.resolve('wrangler.jsonc'), 'utf8')
  const stripped = raw.replace(/\/\/.*$/gm, '').replace(/,(\s*[}\]])/g, '$1')
  const config = JSON.parse(stripped)
  const scope = env ? config.env?.[env] : config
  const entry = scope?.kv_namespaces?.find((ns) => ns.binding === 'NEXT_INC_CACHE_KV')
  if (!entry) throw new Error(`No NEXT_INC_CACHE_KV binding found for env=${env ?? '(default)'}`)
  return entry.id
}

function main() {
  const buildId = readFileSync(path.resolve('.next/BUILD_ID'), 'utf8').trim()
  const namespaceId = readNamespaceId()

  const keys = JSON.parse(
    wrangler([
      'kv',
      'key',
      'list',
      '--namespace-id',
      namespaceId,
      '--remote',
      '--prefix',
      'incremental-cache/',
    ])
  )

  const prefixes = new Map()
  for (const { name } of keys) {
    const prefix = name.split('/')[1]
    if (!prefixes.has(prefix)) prefixes.set(prefix, [])
    prefixes.get(prefix).push(name)
  }

  const allPrefixes = [...prefixes.keys()]
  const keepPrefixes = new Set(
    [buildId, ...allPrefixes.filter((p) => p !== buildId)].slice(0, KEEP_BUILDS)
  )
  const staleKeys = allPrefixes.filter((p) => !keepPrefixes.has(p)).flatMap((p) => prefixes.get(p))

  console.log(
    `cf-prune-inc-cache: ${allPrefixes.length} build(s) present, keeping [${[...keepPrefixes].join(', ')}], deleting ${staleKeys.length} key(s) from ${allPrefixes.length - keepPrefixes.size} stale build(s)`
  )

  if (staleKeys.length === 0) return

  const tmpDir = mkdtempSync(path.join(tmpdir(), 'cf-prune-inc-cache-'))
  const tmpFile = path.join(tmpDir, 'keys.json')
  writeFileSync(tmpFile, JSON.stringify(staleKeys))
  wrangler(['kv', 'bulk', 'delete', tmpFile, '--namespace-id', namespaceId, '--remote', '--force'])
  rmSync(tmpDir, { recursive: true, force: true })
  console.log(`cf-prune-inc-cache: deleted ${staleKeys.length} stale key(s)`)
}

try {
  main()
} catch (err) {
  console.error('cf-prune-inc-cache: skipped (non-fatal):', err.message)
}
