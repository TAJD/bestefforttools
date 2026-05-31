#!/usr/bin/env node
// Build all project-internal cofferdam plugins (declared in cofferdam.toml).
//
// Their dist/ and node_modules/ are gitignored, so EVERY environment that runs
// cofferdam — CI, the pre-push hook, and local `pnpm check` — must build them
// first, or they fail to load and surface as `Warning.PluginLoadFailed`. This
// script is the single source of truth for that build; all callers invoke it
// (`pnpm run cofferdam:plugins`) so the setup can never drift between them.
import { readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'

const root = 'tools/cofferdam-checks'

if (!existsSync(root)) {
  console.log(`[cofferdam-plugins] no ${root}/ directory — nothing to build`)
  process.exit(0)
}

const plugins = readdirSync(root, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => join(root, d.name))
  .filter((dir) => existsSync(join(dir, 'package.json')))

if (plugins.length === 0) {
  console.log('[cofferdam-plugins] no plugin packages found')
  process.exit(0)
}

// shell:true lets `pnpm` resolve to pnpm.cmd on Windows; the args go through as
// an array (not an interpolated shell string), and `dir` is a repo-internal path.
const run = (args) => execFileSync('pnpm', args, { stdio: 'inherit', shell: true })

for (const dir of plugins) {
  console.log(`[cofferdam-plugins] building ${dir}`)
  run(['--dir', dir, 'install', '--frozen-lockfile'])
  run(['--dir', dir, 'build'])
}

console.log(`[cofferdam-plugins] built ${plugins.length} plugin(s)`)
