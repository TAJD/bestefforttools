import { PageTitle } from '@/components/ui/page-title'
import { Feedback } from '@/components/Feedback'

export default function Page() {
  return (
    <>
      <div className="mx-auto max-w-[95%] space-y-6 py-8 sm:max-w-2xl">
        <PageTitle title="Feedback" />
        <Feedback />
      </div>
    </>
  )
}
