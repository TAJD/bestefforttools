import Header from '@/components/Header'
import Image from 'next/image'

export default function Home() {
  return (
    <>
      <Header />
      <div className="grid min-h-screen grid-rows-[20px_1fr_20px] items-center justify-items-center gap-16 p-8 pb-20 font-[family-name:var(--font-geist-sans)] sm:p-20">
        <h1 className="text-light-white mb-8 rounded-lg border bg-gray-800 p-2 text-center text-3xl text-4xl font-bold shadow-md">
          Best effort tools
        </h1>
        <Image
          src="/dumbell.png"
          alt="Dumbbell"
          width={200}
          height={200}
          className="rounded-lg shadow-md"
        />
      </div>
    </>
  )
}
