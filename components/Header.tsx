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
                  className={`rounded-lg border border-powder/20 p-2 ${navigationMenuTriggerStyle()} ${
                    pathname === href
                      ? 'bg-paynes text-powder'
                      : 'bg-celeste text-paynes hover:bg-celeste/80'
                  }`}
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
