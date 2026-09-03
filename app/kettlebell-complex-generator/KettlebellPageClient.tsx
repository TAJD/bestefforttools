'use client'

import React from 'react'
import { useSearchParams } from 'next/navigation'
import KettlebellComplexGenerator from '@/components/KettlebellComplexGenerator'
import { decodeComplexSetup } from '@/lib/kettlebellComplex/shareLink'
import { makeSeed } from '@/lib/seededRng'

export function KettlebellPageClient() {
  const searchParams = useSearchParams()
  const params = React.useMemo(
    () => new URLSearchParams(searchParams?.toString() ?? ''),
    [searchParams]
  )
  const initialSetup = React.useMemo(() => decodeComplexSetup(params), [params])
  const initialSeed = React.useMemo(() => initialSetup.seed ?? makeSeed(), [initialSetup])

  return (
    <KettlebellComplexGenerator
      key={params.toString()}
      initialSeed={initialSeed}
      initialSetup={initialSetup}
    />
  )
}
