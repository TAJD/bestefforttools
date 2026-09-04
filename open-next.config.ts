import { defineCloudflareConfig } from '@opennextjs/cloudflare'

export default {
  ...defineCloudflareConfig(),
  buildCommand:
    'next build && node scripts/cf-prepare-og-static.mjs && node scripts/cf-prepare-cache-headers.mjs',
}
