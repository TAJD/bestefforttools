import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'

interface PnpmLicenseEntry {
  name: string
  versions: string[]
  license: string
  author?: string
  homepage?: string
}

export interface OpenSourcePackage {
  name: string
  version: string
  license: string
  author?: string
  homepage: string
}

const root = process.cwd()
const npmUrl = (name: string) => `https://www.npmjs.com/package/${name}`

function cleanUrl(url: string | undefined, name: string): string {
  if (!url) return npmUrl(name)
  const trimmed = url
    .replace(/^git\+/, '')
    .replace(/\.git$/, '')
    .replace(/#readme$/, '')
    .replace(/^git:\/\//, 'https://')
    .replace(/^ssh:\/\/git@/, 'https://')
    .replace(/^git@github\.com:/, 'https://github.com/')
    .replace(/^github:/, 'https://github.com/')
  return trimmed.startsWith('https://') || trimmed.startsWith('http://') ? trimmed : npmUrl(name)
}

function cleanAuthor(author: string | undefined): string | undefined {
  const name = author
    ?.replace(/<[^>]*>/g, '')
    .replace(/\([^)]*\)/g, '')
    .trim()
  return name && !name.includes('@') ? name : undefined
}

function runtimePackages(): OpenSourcePackage[] {
  const raw = execFileSync('pnpm', ['licenses', 'list', '--prod', '--json'], {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
  })
  const grouped = JSON.parse(raw) as Record<string, PnpmLicenseEntry[]>
  return Object.values(grouped)
    .flat()
    .map((entry) => ({
      name: entry.name,
      version: entry.versions.join(', '),
      license: entry.license,
      ...(cleanAuthor(entry.author) ? { author: cleanAuthor(entry.author) } : {}),
      homepage: cleanUrl(entry.homepage, entry.name),
    }))
}

function toolPackages(devDependencies: Record<string, string>): OpenSourcePackage[] {
  const require = createRequire(path.join(root, 'package.json'))
  return Object.keys(devDependencies).flatMap((name) => {
    if (name.startsWith('@types/')) return []
    let manifestPath: string
    try {
      manifestPath = require.resolve(`${name}/package.json`)
    } catch {
      manifestPath = path.join(root, 'node_modules', name, 'package.json')
    }
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
    const author = cleanAuthor(
      typeof manifest.author === 'string' ? manifest.author : manifest.author?.name
    )
    const repo =
      typeof manifest.repository === 'string' ? manifest.repository : manifest.repository?.url
    return [
      {
        name,
        version: manifest.version,
        license: manifest.license ?? 'See repository',
        ...(author ? { author } : {}),
        homepage: cleanUrl(manifest.homepage ?? repo, name),
      },
    ]
  })
}

const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'))
const byName = (a: OpenSourcePackage, b: OpenSourcePackage) => a.name.localeCompare(b.name)
const output = {
  runtime: runtimePackages().sort(byName),
  tools: toolPackages(pkg.devDependencies).sort(byName),
}

const target = path.join(root, 'content', 'openSource.generated.json')
writeFileSync(target, `${JSON.stringify(output, null, 2)}\n`)
console.log(
  `open source: ${output.runtime.length} runtime packages, ${output.tools.length} tools -> ${target}`
)
