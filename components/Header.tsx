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
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu'
import { ThemeToggle } from '@/components/theme-toggle'
import { navigationItems } from '@/config/navigation'

export default function Header() {
  const pathname = usePathname()

  return (
    <div className="flex items-center justify-between bg-verdigris p-4 shadow-md dark:bg-paynes">
      <div className="flex flex-1 items-center justify-center">
        <DropdownMenu>
          <DropdownMenuTrigger className="text-white md:hidden">Menu</DropdownMenuTrigger>
          <DropdownMenuContent className="flex flex-col items-center bg-white dark:bg-gray-800">
            {navigationItems.map(({ href, label }) => (
              <DropdownMenuItem key={href} asChild>
                <Link className="px-2 py-1 text-center" href={href}>
                  {label}
                </Link>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <nav className="hidden md:flex">
          <NavigationMenu>
            <NavigationMenuList className="flex flex-row gap-4">
              {navigationItems.map(({ href, label }) => (
                <NavigationMenuItem key={href}>
                  <Link href={href} legacyBehavior passHref>
                    <NavigationMenuLink
                      className={`rounded-lg border border-gray-200 p-2 ${navigationMenuTriggerStyle()} bg-white text-gray-900 hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 ${pathname === href ? 'ring-2 ring-gray-900 dark:ring-gray-100' : ''}`}
                    >
                      {label}
                    </NavigationMenuLink>
                  </Link>
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>
        </nav>
      </div>
      <ThemeToggle />
    </div>
  )
}
