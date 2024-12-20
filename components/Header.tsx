import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuLink,
  navigationMenuTriggerStyle
} from '@/components/ui/navigation-menu' // Adjust import as needed
import Link from 'next/link'

export default function Header() {
  return (
    <div className="flex justify-center items-center p-4">
      <NavigationMenu>
        <NavigationMenuList>
          <NavigationMenuItem>
            <Link href="/" legacyBehavior passHref>
              <NavigationMenuLink className={`border p-2 rounded ${navigationMenuTriggerStyle()}`}>
                Home
              </NavigationMenuLink>
            </Link>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <Link href="/workouts" legacyBehavior passHref>
              <NavigationMenuLink className={`border p-2 rounded ${navigationMenuTriggerStyle()}`}>
                Workouts
              </NavigationMenuLink>
            </Link>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <Link href="/timer" legacyBehavior passHref>
              <NavigationMenuLink className={`border p-2 rounded ${navigationMenuTriggerStyle()}`}>
                Timer
              </NavigationMenuLink>
            </Link>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </div>
  )
}