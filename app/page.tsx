import { JsonLdSchema } from '@/components/JsonLdSchema'
import { HomeCard } from '@/components/HomeCard'
import { navigationItems } from '@/config/navigation'

export default function Home() {
  return (
    <>
      <div className="mx-auto max-w-[95%] space-y-6 py-8 sm:max-w-2xl">
        <h1 className="mb-8 rounded-xl border border-verdigris bg-celeste p-4 text-3xl font-bold text-paynes shadow-md">
          Best effort tools
        </h1>
        <div className="mb-8 rounded-xl border border-verdigris bg-powder p-4 text-lg text-paynes shadow-md">
          <p>
            This site is about creating impactful tools that help you push your performance. Whether
            you need flexible workout timers or personalized workout plans, these tools are designed
            to help you do your best.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {navigationItems.map((item) => (
            <HomeCard key={item.href} {...item} />
          ))}
        </div>
      </div>
      <JsonLdSchema />
    </>
  )
}
