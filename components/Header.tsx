'use client'

import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuLink,
  navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function Header() {
  const pathname = usePathname()
  return (
    <div className="flex items-center justify-center bg-verdigris p-4 shadow-md">
      <NavigationMenu>
        <NavigationMenuList className="flex gap-4">
          {[
            { href: '/', label: 'Home' },
            { href: '/workouts', label: 'Workout Generator' },
            { href: '/timer', label: 'Timer' },
          ].map(({ href, label }) => (
            <NavigationMenuItem key={href}>
              <Link href={href} legacyBehavior passHref>
                <NavigationMenuLink
                  className={`rounded-lg border border-gray-200 p-2 ${navigationMenuTriggerStyle()} bg-white text-gray-900 hover:bg-gray-100 dark:bg-gray-800 dark:text-gray-100 ${pathname === href ? 'ring-2 ring-gray-900 dark:ring-gray-100' : ''}`}
                >
                  {label}
                </NavigationMenuLink>
              </Link>
            </NavigationMenuItem>
          ))}
        </NavigationMenuList>
      </NavigationMenu>
    </div>
  )
}
