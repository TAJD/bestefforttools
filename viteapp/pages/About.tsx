import { PageTitle } from '@/components/ui/page-title'
import { Link } from '@/components/Link'
import { organizationStructuredData } from '@/lib/structuredData'
import { Breadcrumbs } from '../components/Breadcrumbs'

const VALUES = [
  {
    title: 'Accessibility',
    description:
      "Fitness tools should be free and available to everyone, regardless of budget or location. We believe quality workout programming shouldn't be behind a paywall.",
  },
  {
    title: 'Simplicity',
    description:
      "Great workouts don't need to be complicated. Our tools are designed to generate effective training in seconds, removing the paralysis of choice.",
  },
  {
    title: 'Community',
    description:
      "We're built by athletes, for athletes. Every feature is designed based on real needs from the CrossFit, HYROX, and functional fitness communities.",
  },
  {
    title: 'Variety',
    description:
      'Consistency comes from variety. Our randomized workouts keep training fresh, preventing boredom and ensuring balanced physical development.',
  },
]

export function About() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationStructuredData) }}
      />
      <main>
        <Breadcrumbs items={[{ label: 'About', href: '/about' }]} />
        <PageTitle title="About Iron Volume" />

        <section>
          <h2>Our Mission</h2>
          <p>
            Iron Volume exists to make high-quality workout programming accessible to everyone.
            Whether you&apos;re training for a HYROX competition, following CrossFit methodology, or
            simply pursuing functional fitness, you deserve access to effective, varied workouts
            without barriers.
          </p>
          <p>
            We believe the best workout is the one you actually do. By removing the friction of
            workout planning and providing instant, customized routines, we help athletes focus on
            what matters: showing up and putting in the work.
          </p>
        </section>

        <section>
          <h2>The Story</h2>
          <p>
            Iron Volume was born from a simple frustration: spending more time planning workouts
            than actually training. As functional fitness athletes ourselves, we noticed a pattern -
            the paradox of choice was preventing us from just getting started.
          </p>
          <p>
            We built the first version of the workout generator for personal use, helping us create
            varied, time-appropriate workouts in seconds rather than scrolling through endless
            programming options. The response from friends and training partners was immediate:
            &quot;Can I use this too?&quot;
          </p>
          <p>
            What started as a personal tool evolved into a platform serving thousands of athletes
            worldwide. We&apos;ve added HYROX-specific training generators, expanded our exercise
            library to 100+ movements, and built features based on direct feedback from our
            community.
          </p>
          <p>
            Today, Iron Volume generates thousands of workouts every week for athletes training in
            gyms, at home, and everywhere in between. And it will always be free.
          </p>
        </section>

        <section>
          <h2>Our Values</h2>
          <dl>
            {VALUES.map((value) => (
              <div key={value.title}>
                <dt>{value.title}</dt>
                <dd>{value.description}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section>
          <h2>What We Offer</h2>
          <div>
            <h3>Workout Generator</h3>
            <p>
              Create custom WODs, warm-ups, strength sessions, and finishers tailored to your time,
              equipment, and focus area. Supports bodyweight-only to full gym setups.
            </p>
          </div>
          <div>
            <h3>HYROX Training Tools</h3>
            <p>
              Specialized generators for HYROX competition prep, including transition workouts and
              race-specific training with built-in timing optimization.
            </p>
          </div>
          <div>
            <h3>Exercise Library</h3>
            <p>
              Detailed guides for 100+ exercises with instructions, form tips, common mistakes, and
              variations for all fitness levels.
            </p>
          </div>
          <div>
            <h3>Workout Templates</h3>
            <p>
              Pre-designed workout templates for various goals and fitness levels, ready to use or
              customize.
            </p>
          </div>
        </section>

        <section>
          <h2>The Technology</h2>
          <p>
            Iron Volume is built with modern web technologies to ensure fast, reliable performance
            across all devices. Our workout generation algorithms consider exercise timing,
            equipment compatibility, and movement variety to create balanced, effective routines.
          </p>
          <p>
            For HYROX training, we use genetic algorithm optimization to generate workouts that
            match target times while maintaining proper exercise distribution and race-specific
            requirements. This ensures your training mirrors actual competition demands.
          </p>
        </section>

        <section>
          <h2>Get Involved</h2>
          <p>
            We&apos;re always looking to improve and add features based on athlete feedback. Have an
            idea, found a bug, or just want to say hi?
          </p>
          <a href="mailto:feedback@ironvolume.com">Email feedback</a>
        </section>

        <section>
          <h2>Ready to Start Training?</h2>
          <p>Join thousands of athletes using Iron Volume to power their training.</p>
          <Link href="/workout-generator">Generate Your First Workout</Link>
        </section>
      </main>
    </>
  )
}
