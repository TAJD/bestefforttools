export interface Config {
  appTitle: string
  appDescription: string
  appUrl: string
  domainName: string
  siteName: string
  seo: {
    title: string
    description: string
    url: string
  }
}

const config: Config = {
  appTitle: 'Free Workout Generator | WOD, Hyrox & CrossFit Training Plans',
  siteName: 'Iron Volume',
  appDescription:
    'Generate custom workouts in seconds. Free WOD generator with 100+ exercises for CrossFit, Hyrox, functional fitness. Perfect for gym, home, or competition prep.',
  appUrl: 'https://www.ironvolume.com',
  domainName: 'www.ironvolume.com',
  seo: {
    title: 'Free Workout Generator | WOD, Hyrox & CrossFit Training Plans',
    description:
      'Generate custom workouts in seconds. Free WOD generator with 100+ exercises for CrossFit, Hyrox, functional fitness. Perfect for gym, home, or competition prep.',
    url: 'https://www.ironvolume.com',
  },
}

export default config
