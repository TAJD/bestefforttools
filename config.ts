export interface Config {
  appTitle: string
  appDescription: string
  appUrl: string
  domainName: string
  seo: {
    title: string
    description: string
    url: string
  }
}

const config: Config = {
  appTitle: 'Best effort tools',
  appDescription:
    'Generate workouts, WODs and warm ups then time them. Tools for giving your best effort.',
  appUrl: 'https://bestefforttools.com',
  domainName: 'bestefforttools.com',
  seo: {
    title: 'Best effort tools',
    description:
      'Generate workouts, WODs and warm ups then time them. Tools for giving your best effort.',
    url: 'https://bestefforttools.com',
  },
}

export default config
