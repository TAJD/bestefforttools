import WorkoutTimerApp from '@/components/WorkoutTimerApp'
import Header from '@/components/Header'

export default function Page() {
  return (
    <>
      <Header />
      <div className="mx-auto max-w-[95%] space-y-6 py-8 sm:max-w-2xl">
        <h1 className="mb-8 text-3xl font-bold">Timer</h1>
        <WorkoutTimerApp />
      </div>
    </>
  )
}