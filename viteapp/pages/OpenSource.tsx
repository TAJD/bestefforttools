import { PageTitle } from '@/components/ui/page-title'
import { Link } from '@/components/Link'
import openSource from '@/content/openSource.generated.json'
import { breadcrumbStructuredData } from '@/lib/structuredData'
import config from '@/config'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { ToolPage } from '../components/ToolPage'

interface OpenSourcePackage {
  name: string
  version: string
  license: string
  author?: string
  homepage: string
}

const FONTS: OpenSourcePackage[] = [
  {
    name: 'Bebas Neue',
    version: 'v16',
    license: 'OFL-1.1',
    author: 'Dharma Type',
    homepage: 'https://fonts.google.com/specimen/Bebas+Neue',
  },
  {
    name: 'Inter',
    version: 'v20',
    license: 'OFL-1.1',
    author: 'Rasmus Andersson',
    homepage: 'https://rsms.me/inter/',
  },
  {
    name: 'JetBrains Mono',
    version: 'v24',
    license: 'OFL-1.1',
    author: 'JetBrains',
    homepage: 'https://www.jetbrains.com/lp/mono/',
  },
]

const breadcrumbData = breadcrumbStructuredData([
  { name: 'Home', url: config.appUrl },
  { name: 'Open source', url: `${config.appUrl}/open-source` },
])

function groupByLicense(packages: OpenSourcePackage[]) {
  const groups = new Map<string, OpenSourcePackage[]>()
  for (const pkg of packages) groups.set(pkg.license, [...(groups.get(pkg.license) ?? []), pkg])
  return [...groups.entries()].sort((a, b) => b[1].length - a[1].length)
}

function PackageTable({ packages, caption }: { packages: OpenSourcePackage[]; caption: string }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b-2 border-ink text-left dark:border-bone">
            <th scope="col" className="py-2 pr-4 font-mono text-[10px] uppercase tracking-widest">
              Package
            </th>
            <th
              scope="col"
              className="hidden py-2 pr-4 font-mono text-[10px] uppercase tracking-widest sm:table-cell"
            >
              Version
            </th>
            <th scope="col" className="py-2 pr-4 font-mono text-[10px] uppercase tracking-widest">
              License
            </th>
            <th
              scope="col"
              className="hidden py-2 font-mono text-[10px] uppercase tracking-widest sm:table-cell"
            >
              Author
            </th>
          </tr>
        </thead>
        <tbody>
          {packages.map((pkg) => (
            <tr key={pkg.name} className="border-b border-ink/20 dark:border-bone/20">
              <td className="py-2 pr-4">
                <a
                  href={pkg.homepage}
                  rel="noopener noreferrer"
                  target="_blank"
                  className="inline-flex min-h-11 items-center break-all"
                >
                  {pkg.name}
                </a>
                <span className="mt-0.5 block text-xs text-fg-muted sm:hidden">
                  {pkg.version}
                  {pkg.author ? ` · ${pkg.author}` : ''}
                </span>
              </td>
              <td className="hidden py-2 pr-4 font-mono text-xs text-fg-muted sm:table-cell">
                {pkg.version}
              </td>
              <td className="py-2 pr-4 align-top font-mono text-xs">{pkg.license}</td>
              <td className="hidden py-2 text-fg-muted sm:table-cell">{pkg.author ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function OpenSource() {
  const runtime = openSource.runtime as OpenSourcePackage[]
  const tools = openSource.tools as OpenSourcePackage[]
  const runtimeGroups = groupByLicense(runtime)

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbData) }}
      />
      <ToolPage wide>
        <Breadcrumbs items={[{ label: 'Open source', href: '/open-source' }]} />
        <PageTitle
          eyebrow="Credits"
          title="Open source"
          description="Iron Volume is built on open source software. Thank you to everyone who maintains it. Full license texts are in each project's repository."
        />

        <section aria-labelledby="oss-own">
          <h2 id="oss-own">Iron Volume</h2>
          <p>
            Iron Volume&apos;s own code is licensed under AGPL-3.0. The blog posts and the Iron
            Volume name and logo are not covered by it. Read the source at{' '}
            <a
              href="https://github.com/TAJD/bestefforttools"
              rel="noopener noreferrer"
              target="_blank"
            >
              github.com/TAJD/bestefforttools
            </a>
            .
          </p>
        </section>

        <section aria-labelledby="oss-fonts">
          <h2 id="oss-fonts">Fonts</h2>
          <p>Served from Iron Volume under the SIL Open Font License.</p>
          <PackageTable packages={FONTS} caption="Fonts" />
        </section>

        <section aria-labelledby="oss-runtime">
          <h2 id="oss-runtime">In the app</h2>
          <p>
            {runtime.length} packages are part of the code your browser runs, including React, Radix
            UI, Tailwind Merge, Zod and Lucide icons.
          </p>
          <div className="space-y-3">
            {runtimeGroups.map(([license, packages]) => (
              <details
                key={license}
                className="border-2 border-ink p-4 dark:border-bone [&[open]>summary]:mb-3"
              >
                <summary className="cursor-pointer font-mono text-xs font-bold uppercase tracking-widest">
                  {license} · {packages.length} {packages.length === 1 ? 'package' : 'packages'}
                </summary>
                <PackageTable packages={packages} caption={`${license} packages`} />
              </details>
            ))}
          </div>
        </section>

        <section aria-labelledby="oss-tools">
          <h2 id="oss-tools">Used to build it</h2>
          <p>Tools for building, testing and deploying the site. None of this code ships to you.</p>
          <PackageTable packages={tools} caption="Build tools" />
        </section>

        <p className="text-sm text-fg-muted">
          Spotted a missing credit? <Link href="/feedback">Let us know</Link>.
        </p>
      </ToolPage>
    </>
  )
}
