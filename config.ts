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
  appTitle: 'Best Effort Tools - Free Workout Generator',
  appDescription:
    'Create custom workouts, HYROX training plans, and fitness routines in seconds. Free workout generator with 100+ exercises. Perfect for gym, home, or competition prep.',
  appUrl: 'https://bestefforttools.com',
  domainName: 'bestefforttools.com',
  seo: {
    title: 'Best Effort Tools - Free Workout Generator',
    description:
      'Create custom workouts, HYROX training plans, and fitness routines in seconds. Free workout generator with 100+ exercises. Perfect for gym, home, or competition prep.',
    url: 'https://bestefforttools.com',
  },
}

export default config
