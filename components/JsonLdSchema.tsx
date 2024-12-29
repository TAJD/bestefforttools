import config from '@/config'

export const JsonLdSchema = () => {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          applicationSubCategory: 'FitnessApplication',
          operatingSystem: 'All',
          name: config.appTitle,
          description: config.appDescription,
          image: `${config.appUrl}/dumbell.png`,
          url: config.appUrl,
          author: {
            '@type': 'Person',
            name: 'Thomas Dickson',
          },
          datePublished: new Date().toISOString().split('T')[0],
          applicationCategory: 'HealthApplication',
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: '5',
            ratingCount: '1',
          },
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
            availability: 'https://schema.org/InStock',
          },
        }),
      }}
    />
  )
}
