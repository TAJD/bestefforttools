function closure(manifest, key, seen = new Set()) {
  if (seen.has(key)) return seen
  if (!manifest[key]) throw new Error(`prerender: ${key} is not in the Vite manifest`)
  seen.add(key)
  for (const dep of manifest[key].imports ?? []) closure(manifest, dep, seen)
  return seen
}

// The modules the loaders import dynamically; each is its own chunk in front of the shared store.
const STORES = {
  'daily-wods': 'lib/dailyWodStore.ts',
  'daily-kettlebell-wods': 'lib/dailyKettlebellStore.ts',
}

function dailyDataKeys(manifest, folder, date) {
  const store = STORES[folder]
  const prefix = `content/${folder}/`
  const days = [...closure(manifest, store)]
    .flatMap((key) => manifest[key].dynamicImports ?? [])
    .filter((dep) => dep.startsWith(prefix))
  const day = date ? `${prefix}${date}.json` : days.sort().at(-1)
  if (!days.includes(day)) throw new Error(`prerender: no ${folder} chunk for ${date ?? 'latest'}`)
  return [store, day]
}

/**
 * Chunk URLs a route needs beyond the entry's own static graph, so the browser
 * can fetch them in parallel with the entry rather than discovering them only
 * once the entry has run. These go after the inline <style>: putting preloads
 * ahead of the styles is what regressed first paint in IV-320.
 *
 * @param {{ manifest: Record<string, { file?: string, imports?: string[], dynamicImports?: string[] }>,
 *   source: string, dailyData?: string[], date?: string, alreadyInTemplate: Set<string> }} options
 */
export function routePreloads({ manifest, source, dailyData = [], date, alreadyInTemplate }) {
  const keys = [source, ...dailyData.flatMap((folder) => dailyDataKeys(manifest, folder, date))]
  const seen = new Set()
  for (const key of keys) closure(manifest, key, seen)
  return [...seen]
    .map((key) => manifest[key].file)
    .filter((file) => file && !alreadyInTemplate.has(`/${file}`))
}
