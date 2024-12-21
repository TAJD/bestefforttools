import React from 'react'
import Link from 'next/link'
import { Button } from "@/components/ui/button"
import { MessageSquarePlus } from "lucide-react"

export function Footer() {
  return (
    <footer className="bg-verdigris p-4 text-center shadow-inner">
      <div className="flex flex-col items-center gap-4">
        <p className="text-paynes">© 2024 Thomas Dickson. All rights reserved.</p>
        <Button 
          asChild
          variant="secondary" 
          size="sm"
          className="bg-paynes text-white hover:bg-paynes/90 font-medium"
        >
          <Link href="/feedback" className="flex items-center gap-2">
            <MessageSquarePlus className="h-4 w-4" />
            Share Feedback
          </Link>
        </Button>
      </div>
    </footer>
  )
}
