// cofferdam-ignore-file: Warning.UnusedImport: shadcn barrel — primitives are intentionally re-exported regardless of current consumers
// Common UI Library - Barrel Export
// (Design.OrphanExport is suppressed via cofferdam.invariants.toml [public_api].exports = ["components/ui/**"])
// Re-exports all UI components from a single entry point for cleaner imports

// Badge
export { Badge, badgeVariants, type BadgeProps } from './badge'

// Button
export { Button, buttonVariants, type ButtonProps } from './button'

// Card
export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent } from './card'

// Checkbox
export { Checkbox } from './checkbox'

// Dialog
export {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogClose,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from './dialog'

// Dropdown Menu
export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuGroup,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuRadioGroup,
} from './dropdown-menu'

// Form
export {
  useFormField,
  Form,
  FormItem,
  FormLabel,
  FormControl,
  FormDescription,
  FormMessage,
  FormField,
} from './form'

// Input
export { Input } from './input'

// Label
export { Label } from './label'

// Navigation Menu
export {
  navigationMenuTriggerStyle,
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuContent,
  NavigationMenuTrigger,
  NavigationMenuLink,
  NavigationMenuIndicator,
  NavigationMenuViewport,
} from './navigation-menu'

// Page Title
export { PageTitle } from './page-title'

// Select
export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
  SelectScrollUpButton,
  SelectScrollDownButton,
} from './select'

// Switch
export { Switch } from './switch'

// Textarea
export { Textarea } from './textarea'

// Toast
export {
  type ToastProps,
  type ToastActionElement,
  ToastProvider,
  ToastViewport,
  Toast,
  ToastTitle,
  ToastDescription,
  ToastClose,
  ToastAction,
} from './toast'

// Toaster
export { Toaster } from './toaster'
