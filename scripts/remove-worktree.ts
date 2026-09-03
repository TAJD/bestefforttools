#!/usr/bin/env npx tsx
/**
 * Remove a git worktree, retrying through Windows' transient
 * "Directory not empty" failure (a file still locked by AV/indexer
 * scanning right after `git worktree remove` deletes most of the tree).
 *
 * Usage:
 *   pnpm worktree:remove <path> [--force]
 */

import { execFileSync } from 'node:child_process'
import { existsSync, rmSync } from 'node:fs'

const RETRIES = 5
const RETRY_DELAY_MS = 1000

const args = process.argv.slice(2)
const force = args.includes('--force')
const target = args.find((a) => !a.startsWith('--'))

if (!target) {
  console.error('Usage: pnpm worktree:remove <path> [--force]')
  process.exit(1)
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function removeWorktree(path: string) {
  const gitArgs = ['worktree', 'remove', path, ...(force ? ['--force'] : [])]

  for (let attempt = 1; attempt <= RETRIES; attempt++) {
    try {
      execFileSync('git', gitArgs, { stdio: 'inherit' })
      console.log(`✓ Removed worktree ${path}`)
      return
    } catch {
      if (attempt === RETRIES) break
      console.warn(`git worktree remove failed (attempt ${attempt}/${RETRIES}), retrying…`)
      await sleep(RETRY_DELAY_MS)
    }
  }

  if (existsSync(path)) {
    console.warn(`Falling back to manual delete of ${path}`)
    rmSync(path, { recursive: true, force: true, maxRetries: RETRIES, retryDelay: RETRY_DELAY_MS })
  }
  execFileSync('git', ['worktree', 'prune'], { stdio: 'inherit' })
  console.log(`✓ Removed worktree ${path} (after manual cleanup)`)
}

await removeWorktree(target)
