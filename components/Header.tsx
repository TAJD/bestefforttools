'use client'

import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuLink,
  navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu' // Adjust import as needed
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function Header() {
  const pathname = usePathname()
  return (
    <div className="flex items-center justify-center bg-gray-900 p-4 shadow-md">
      <NavigationMenu>
        <NavigationMenuList className="flex gap-4">
          <NavigationMenuItem>
            <Link href="/" legacyBehavior passHref>
              <NavigationMenuLink
                className={`text-light-white rounded-lg border bg-gray-800 p-2 ${navigationMenuTriggerStyle()} ${
                  pathname === '/' ? 'text-accent-foreground bg-accent' : 'hover:bg-gray-700'
                }`}
              >
                Home
              </NavigationMenuLink>
            </Link>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <Link href="/workouts" legacyBehavior passHref>
              <NavigationMenuLink
                className={`text-light-white rounded-lg border bg-gray-800 p-2 ${navigationMenuTriggerStyle()} ${
                  pathname === '/workouts'
                    ? 'text-accent-foreground bg-accent'
                    : 'hover:bg-gray-700'
                }`}
              >
                Workout Generator
              </NavigationMenuLink>
            </Link>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <Link href="/timer" legacyBehavior passHref>
              <NavigationMenuLink
                className={`text-light-white rounded-lg border bg-gray-800 p-2 ${navigationMenuTriggerStyle()} ${
                  pathname === '/timer' ? 'text-accent-foreground bg-accent' : 'hover:bg-gray-700'
                }`}
              >
                Timer
              </NavigationMenuLink>
            </Link>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </div>
  )
}
