import Link from 'next/link'
import { JsonLdSchema } from '@/components/JsonLdSchema'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'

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
          <Card className="border-verdigris bg-celeste p-0 shadow-md transition-shadow hover:shadow-lg">
            <Link href="/workouts" className="block rounded-xl p-6">
              <CardHeader className="p-0">
                <CardTitle className="mb-2 text-xl font-bold text-paynes">
                  Workout Generator
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <p className="text-paynes">Easily create a quick workout plan.</p>
              </CardContent>
            </Link>
          </Card>
          <Card className="border-verdigris bg-celeste p-0 shadow-md transition-shadow hover:shadow-lg">
            <Link href="/timer" className="block rounded-xl p-6">
              <CardHeader className="p-0">
                <CardTitle className="mb-2 text-xl font-bold text-paynes">Timer</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <p className="text-paynes">Track your workout intervals precisely.</p>
              </CardContent>
            </Link>
          </Card>
        </div>
      </div>
      <JsonLdSchema />
    </>
  )
}
