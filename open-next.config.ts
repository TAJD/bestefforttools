import { defineCloudflareConfig } from '@opennextjs/cloudflare'
import kvIncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/kv-incremental-cache'

export default {
  ...defineCloudflareConfig({ incrementalCache: kvIncrementalCache }),
  buildCommand:
    'next build && node scripts/cf-prepare-og-static.mjs && node scripts/cf-prepare-cache-headers.mjs',
}
