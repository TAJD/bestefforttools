import React from 'react'
import { HyroxAnalyzer } from '@/components/HyroxAnalyzer'
import { PageTitle } from '@/components/ui/page-title'
import { seoConfigs } from '@/lib/seoConfigs'

export const metadata = seoConfigs.hyroxAnalyzer

export default function HyroxAnalyzerPage() {
  return (
    <div className="mx-auto max-w-[95%] space-y-6 py-8 lg:max-w-5xl">
      <PageTitle title="HYROX Race Analyzer" />
      <p className="text-center text-gray-600 dark:text-gray-400">
        Load your HYRESULT data to analyze performance and simulate improvements
      </p>
      <HyroxAnalyzer />
    </div>
  )
}
