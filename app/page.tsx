import Header from '@/components/Header'

export default function Home() {
  return (
    <>
      <Header />
      <div className="grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20 font-[family-name:var(--font-geist-sans)]">
        <h1 className="text-4xl font-bold text-center mb-8 text-3xl font-bold border p-2 rounded-lg text-light-white bg-gray-800 shadow-md">Best effort tools</h1>
      </div>
    </>
  );
}
