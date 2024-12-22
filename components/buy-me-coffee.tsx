'use client'

import { Coffee } from 'lucide-react'
import { Button } from './ui/button'

interface BuyMeCoffeeProps {
  username: string
}

export function BuyMeCoffee({ username }: BuyMeCoffeeProps) {
  return (
    <Button
      variant="outline"
      onClick={() => window.open(`https://www.buymeacoffee.com/${username}`, '_blank')}
      className="gap-2"
    >
      <Coffee className="h-4 w-4" />
      Buy me a coffee
    </Button>
  )
}
