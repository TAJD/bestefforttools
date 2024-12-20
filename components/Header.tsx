"use client";

import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuLink,
  navigationMenuTriggerStyle
} from '@/components/ui/navigation-menu' // Adjust import as needed
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function Header() {
  const pathname = usePathname()
  return (
    <div className="flex justify-center items-center p-4 shadow-md bg-gray-900">
      <NavigationMenu>
        <NavigationMenuList className="flex gap-4">
          <NavigationMenuItem>
            <Link href="/" legacyBehavior passHref>
              <NavigationMenuLink
                className={`border p-2 rounded-lg text-light-white bg-gray-800 ${navigationMenuTriggerStyle()} ${
                  pathname === '/' ? 'bg-accent text-accent-foreground' : 'hover:bg-gray-700'
                }`}
              >
                Home
              </NavigationMenuLink>
            </Link>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <Link href="/workouts" legacyBehavior passHref>
              <NavigationMenuLink
                className={`border p-2 rounded-lg text-light-white bg-gray-800 ${navigationMenuTriggerStyle()} ${
                  pathname === '/workouts' ? 'bg-accent text-accent-foreground' : 'hover:bg-gray-700'
                }`}
              >
                Workout Generator
              </NavigationMenuLink>
            </Link>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <Link href="/timer" legacyBehavior passHref>
              <NavigationMenuLink
                className={`border p-2 rounded-lg text-light-white bg-gray-800 ${navigationMenuTriggerStyle()} ${
                  pathname === '/timer' ? 'bg-accent text-accent-foreground' : 'hover:bg-gray-700'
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