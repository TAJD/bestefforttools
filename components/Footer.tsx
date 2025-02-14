import React from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { MessageSquarePlus } from 'lucide-react'
import { BuyMeCoffee } from '@/components/buy-me-coffee'

export function Footer() {
  return (
    <footer className="bg-verdigris p-4 text-center shadow-inner">
      <div className="flex flex-col items-center gap-4">
        <p className="text-gray-900 dark:text-gray-100">
          © 2024-{new Date().getFullYear()} Thomas Dickson. All rights reserved.
        </p>
        <div className="flex gap-4">
          <Button
            asChild
            variant="outline"
            className="gap-2 bg-white text-gray-900 hover:bg-gray-100 dark:bg-gray-800 dark:text-gray-100"
          >
            <Link href="/feedback" className="flex items-center gap-2">
              <MessageSquarePlus className="h-4 w-4" />
              Share Feedback
            </Link>
          </Button>
          <BuyMeCoffee username="tajd" />
        </div>
      </div>
    </footer>
  )
}
