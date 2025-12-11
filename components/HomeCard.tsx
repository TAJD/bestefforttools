'use client'

import Link from 'next/link'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { NavigationItem } from '@/types/navigation'
import { HoverLift } from '@/components/animations'

export const HomeCard = ({ href, label, description }: NavigationItem) => {
  if (!description || href === '/') return null

  return (
    <HoverLift scale={1.02} y={-5}>
      <Card className="border-verdigris bg-celeste p-0 shadow-md transition-shadow hover:shadow-xl dark:border-gray-700 dark:bg-gray-800">
        <Link href={href} className="block rounded-xl p-6">
          <CardHeader className="p-0">
            <CardTitle className="mb-2 text-xl font-bold text-paynes dark:text-white">
              {label}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <p className="text-paynes dark:text-gray-300">{description}</p>
          </CardContent>
        </Link>
      </Card>
    </HoverLift>
  )
}
