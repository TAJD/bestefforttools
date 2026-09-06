import config from '@/config'

interface SeoTagsInput {
  title?: string
  description?: string
  keywords?: string[]
  robots?: { index?: boolean; follow?: boolean }
}

// These are all the SEO tags you can add to your pages.
// It prefills data with default title/description/OG, etc.. and you can cusotmize it for each page.
// It's already added in the root layout.js so you don't have to add it to every pages
// But I recommend to set the canonical URL for each page (export const metadata = getSEOTags({canonicalUrlRelative: "/"});)
// See https://shipfa.st/docs/features/seo
export const getSEOTags = ({
  title,
  description,
  canonicalUrlRelative,
  extraTags,
  robots,
}: SeoTagsInput & {
  canonicalUrlRelative?: string
  extraTags?: Record<string, string>
} = {}) => {
  return {
    // up to 50 characters (what does your app do for the user?) > your main should be here
    title: title || config.appTitle,
    // up to 160 characters (how does your app help the user?)
    description: description || config.appDescription,
    applicationName: config.appTitle,
    manifest: '/manifest.webmanifest',
    // set a base URL prefix for other fields that require a fully qualified URL (.e.g og:image: og:image: 'https://yourdomain.com/share.png' => '/share.png')
    metadataBase: new URL(
      process.env.NODE_ENV === 'development'
        ? 'http://localhost:3000/'
        : `https://${config.domainName}/`
    ),

    openGraph: {
      title: title || config.appTitle,
      description: description || config.appDescription,
      url: canonicalUrlRelative
        ? new URL(canonicalUrlRelative, config.appUrl).toString()
        : config.appUrl,
      siteName: config.siteName,
      locale: 'en_US',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: title || config.appTitle,
      description: description || config.appDescription,
    },

    // Canonical URL + RSS/Atom feed discovery for every page.
    alternates: {
      ...(canonicalUrlRelative ? { canonical: canonicalUrlRelative } : {}),
      types: {
        'application/rss+xml': '/feed.xml',
        'application/atom+xml': '/atom.xml',
      },
    },

    // If you want to add extra tags, you can pass them here
    ...extraTags,
    ...(robots !== undefined ? { robots } : {}),
  }
}
