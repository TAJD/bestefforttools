import {
  websiteStructuredData,
  organizationStructuredData,
  faqStructuredData,
} from '@/lib/structuredData'

const homepageFAQs = [
  {
    question: 'How do I create a WOD?',
    answer:
      'Creating a WOD (Workout of the Day) is simple: go to our Workout Generator, select "WOD" as your workout type, choose your focus area (e.g., full body, upper body), set your available time, and select your equipment. Click generate and you\'ll receive a professional WOD with exercises, reps, and format. All WODs are randomized to keep training fresh and challenging.',
  },
  {
    question: 'What is a HYROX workout?',
    answer:
      'HYROX is a global fitness race combining running with functional workout stations. A HYROX workout typically includes exercises like sled pushes, sled pulls, burpee broad jumps, rowing, ski erg, sandbag lunges, and wall balls. Our HYROX workout generator creates competition-specific training sessions that help you prepare for race transitions and build the endurance needed for this demanding event.',
  },
  {
    question: 'What are the best warm-up exercises for CrossFit?',
    answer:
      'Effective CrossFit warm-ups include dynamic movements like air squats, jumping jacks, mountain climbers, inchworms, and arm circles. Our warm-up generator creates 5-15 minute routines that prepare your body for intense training by increasing heart rate, mobilizing joints, and activating key muscle groups. Each warm-up is customized based on your main workout focus.',
  },
  {
    question: 'Is Best Effort Tools free to use?',
    answer:
      'Yes, Best Effort Tools is completely free to use with no subscriptions, hidden fees, or premium tiers. All features including the workout generator, HYROX training plans, deck of cards workouts, and exercise library are available at no cost. You don\'t even need to create an account - just visit the site and start generating workouts immediately.',
  },
  {
    question: 'What equipment do I need?',
    answer:
      'You can use Best Effort Tools with any equipment level - from none at all to a full gym. Our equipment filter lets you select what you have available: bodyweight only, dumbbells, barbells, kettlebells, resistance bands, pull-up bars, rowing machines, and more. The workout generator will only include exercises you can perform with your selected equipment.',
  },
  {
    question: 'Can I use this for home workouts?',
    answer:
      'Absolutely! Best Effort Tools is perfect for home workouts. Select "bodyweight only" or add basic equipment like dumbbells or resistance bands. Many users train exclusively from home using our generator to create varied, effective routines without needing a gym membership.',
  },
]

export const JsonLdSchema = () => {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(websiteStructuredData),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationStructuredData),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqStructuredData(homepageFAQs)),
        }}
      />
    </>
  )
}
