import Header from '@/components/Header'
import Image from 'next/image'

export default function Home() {
  return (
    <>
      <Header />
      <div className="mx-auto max-w-[95%] space-y-6 py-8 sm:max-w-2xl">
        <h1 className="mb-8 rounded-xl border border-verdigris bg-celeste p-4 text-3xl font-bold text-paynes shadow-md">
          Best effort tools
        </h1>
        {/* <Image
          src="/dumbell.png"
          alt="Dumbbell"
          width={200}
          height={200}
          className="rounded-lg shadow-md"
        /> */}
      </div>
    </>
  )
}
