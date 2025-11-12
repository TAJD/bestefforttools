# Implementation Guide for New Tools & Components

This guide documents the patterns, conventions, and architecture used across Best Effort Tools. Follow these patterns when implementing new tools or components to maintain consistency.

## Table of Contents

1. [Project Structure](#project-structure)
2. [Component Architecture](#component-architecture)
3. [Styling Conventions](#styling-conventions)
4. [API Route Patterns](#api-route-patterns)
5. [Type Definitions](#type-definitions)
6. [SEO Implementation](#seo-implementation)
7. [State Management](#state-management)
8. [Form Patterns](#form-patterns)
9. [Navigation Integration](#navigation-integration)
10. [Testing](#testing)

---

## Project Structure

### Directory Organization

```
bestefforttools/
├── app/                      # Next.js App Router pages
│   ├── [tool-name]/         # Tool page directory
│   │   └── page.tsx         # Page component
│   └── api/                 # API routes
│       └── [endpoint]/
│           └── route.ts     # API handler
├── components/              # React components
│   ├── [ToolName].tsx      # Main tool components
│   └── ui/                  # Reusable UI components (shadcn)
├── lib/                     # Utilities and business logic
│   ├── [toolName]Generator.ts    # Core logic
│   ├── [toolName]Constants.ts   # Configuration/constants
│   └── seoConfigs.ts        # SEO configurations
├── types/                   # TypeScript type definitions
│   └── [feature].ts         # Feature-specific types
└── content/                 # MDX content (blog posts, etc.)
```

### Naming Conventions

- **Pages**: `kebab-case` (e.g., `workout-generator/page.tsx`)
- **Components**: `PascalCase` (e.g., `WorkoutGenerator.tsx`)
- **Utilities**: `camelCase` (e.g., `workoutGenerator.ts`)
- **Constants**: `camelCase` with `SCREAMING_SNAKE_CASE` exports (e.g., `WORKOUT_CONFIG`)
- **Types**: `PascalCase` (e.g., `GeneratedWorkout`)

---

## Component Architecture

### Component Structure Pattern

All tool components follow this structure:

```tsx
'use client'

import React, { useState, useCallback } from 'react'
import {} from /* UI components */ '@/components/ui/[component]'
import {} from /* Types */ '@/types/[feature]'
import {} from /* Constants */ '@/lib/[feature]Constants'

const ToolName: React.FC = () => {
  // 1. State declarations
  const [config, setConfig] = useState<ConfigType>(defaultConfig)
  const [result, setResult] = useState<ResultType | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // 2. Event handlers (use useCallback for expensive operations)
  const handleGenerate = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()
      setIsLoading(true)
      setError(null)

      try {
        const response = await fetch('/api/endpoint', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(config),
        })

        if (!response.ok) throw new Error('Failed to generate')
        const data = await response.json()
        setResult(data)
      } catch (err) {
        setError('Error message')
        console.error('Error:', err)
      } finally {
        setIsLoading(false)
      }
    },
    [config]
  )

  // 3. Render
  return (
    <div className="rounded-xl bg-white p-4 shadow-lg dark:bg-gray-800">
      {/* Form inputs */}
      {/* Results display */}
    </div>
  )
}

export default ToolName
```

### Page Component Pattern

```tsx
import React from 'react'
import ToolComponent from '@/components/ToolComponent'
import { PageTitle } from '@/components/ui/page-title'
import { seoConfigs } from '@/lib/seoConfigs'

export const metadata = seoConfigs.toolName

export default function ToolPage() {
  return (
    <div className="mx-auto max-w-[95%] space-y-6 py-8 sm:max-w-2xl">
      <PageTitle title="Tool Name" />
      <ToolComponent />
    </div>
  )
}
```

---

## Styling Conventions

### Color Palette

The project uses a custom color scheme defined in `tailwind.config.ts`:

```typescript
colors: {
  paynes: '#5d737e',       // Main text color (Paynes Gray)
  verdigris: '#64b6ac',    // Primary/brand color
  celeste: '#c0fdfb',      // Accent color (light blue)
  mint: '#daffef',         // Muted backgrounds
  powder: '#fcfffd',       // Main background (Baby Powder)

  // Semantic colors
  primary: {
    DEFAULT: '#64b6ac',    // verdigris
    hover: '#52a198',      // darker verdigris
  },
  accent: {
    DEFAULT: '#c0fdfb',    // celeste
    hover: '#9cecea',      // darker celeste
  },
}
```

### Common Class Patterns

#### Container Layouts

```tsx
// Main content container
<div className="mx-auto max-w-[95%] space-y-6 py-8 sm:max-w-2xl">

// Tool wrapper (card-like)
<div className="rounded-xl bg-white p-4 shadow-lg dark:bg-gray-800">

// Form grid (3 columns on desktop)
<div className="mb-4 grid gap-4 sm:grid-cols-3">
```

#### Input Components

```tsx
// Select trigger
<SelectTrigger className="w-full rounded-lg text-paynes dark:border-gray-600 dark:bg-gray-700">

// Select content
<SelectContent className="rounded-lg border border-verdigris bg-powder">

// Select item
<SelectItem value="..." className="text-paynes">
```

#### Buttons

```tsx
// Primary button
<button className="rounded-lg bg-verdigris px-6 py-3 text-powder transition-colors hover:bg-verdigris/90">

// Secondary button
<button className="rounded-lg border border-verdigris px-6 py-3 text-verdigris transition-colors hover:bg-celeste">
```

#### Dark Mode Support

Always include dark mode variants:

```tsx
className = 'bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100'
```

### Responsive Design

Use Tailwind's responsive prefixes:

- `sm:` - 640px and up
- `md:` - 768px and up
- `lg:` - 1024px and up

```tsx
<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
```

---

## API Route Patterns

### Basic API Route Structure

Location: `app/api/[endpoint]/route.ts`

```typescript
import { NextResponse } from 'next/server'
import { generateSomething } from '@/lib/generator'
import { ConfigType } from '@/types/feature'

export async function POST(request: Request) {
  try {
    const config: ConfigType = await request.json()

    // Validation
    if (!config.requiredField) {
      throw new Error('Missing required fields')
    }

    // Business logic
    const result = generateSomething(config)

    return NextResponse.json(result)
  } catch (err) {
    console.error('Error:', err)
    return NextResponse.json({ error: 'Failed to generate' }, { status: 500 })
  }
}
```

### API Route Checklist

- ✅ Use `POST` for data generation/creation
- ✅ Validate input data
- ✅ Return `NextResponse.json()`
- ✅ Handle errors with try/catch
- ✅ Log errors with `console.error`
- ✅ Return appropriate status codes
- ✅ Keep business logic in `lib/` files
- ✅ Add corresponding test file

---

## Type Definitions

### Type File Organization

Create domain-specific type files in `types/`:

```typescript
// types/toolName.ts

export type ConfigOption = 'option1' | 'option2' | 'option3'

export interface ToolConfig {
  option: ConfigOption
  value: number
  items: string[]
}

export interface GeneratedResult {
  title: string
  items: Array<{
    name: string
    value: number
  }>
}

export interface ToolConstants {
  options: Array<{
    value: ConfigOption
    label: string
  }>
}
```

### Type Naming Conventions

- **Configs**: `[Feature]Config`
- **Results**: `Generated[Feature]` or `[Feature]Result`
- **Constants**: `[FEATURE]_CONFIG` (uppercase)
- **Props**: `[Component]Props`

---

## SEO Implementation

### SEO Configuration Pattern

Add SEO config in `lib/seoConfigs.ts`:

```typescript
export const seoConfigs = {
  toolName: getSEOTags({
    title: 'Tool Name | Primary Keyword - Best Effort Tools',
    description: 'Compelling 150-160 character description with keywords.',
    keywords: ['primary keyword', 'secondary keyword', 'related term', 'long-tail keyword'],
    canonicalUrlRelative: '/tool-name',
  }),
}
```

### Page Metadata

Apply in page component:

```typescript
import { seoConfigs } from '@/lib/seoConfigs'

export const metadata = seoConfigs.toolName
```

### Sitemap Integration

Add to `app/sitemap.ts`:

```typescript
{
  url: `${config.appUrl}/tool-name`,
  lastModified: new Date(),
  changeFrequency: 'weekly' as const,
  priority: 0.8,
}
```

### Navigation Entry

Add to `config/navigation.ts`:

```typescript
{
  href: '/tool-name',
  label: 'Tool Name',
  description: 'Brief description for navigation menu.',
}
```

---

## State Management

### State Organization Pattern

```typescript
// 1. Configuration state
const [option1, setOption1] = useState<Type>(defaultValue)
const [option2, setOption2] = useState<Type>(defaultValue)

// 2. Result state
const [result, setResult] = useState<ResultType | null>(null)

// 3. UI state
const [isLoading, setIsLoading] = useState(false)
const [error, setError] = useState<string | null>(null)
const [showSection, setShowSection] = useState(false)
```

### State Update Patterns

#### Reset result when config changes

```typescript
setOption((val) => {
  // Update logic
  setResult(null) // Clear old results
  return newValue
})
```

#### Loading states

```typescript
const handleSubmit = async () => {
  setIsLoading(true)
  setError(null)
  try {
    // Operation
  } catch (err) {
    setError('Error message')
  } finally {
    setIsLoading(false)
  }
}
```

---

## Form Patterns

### Form Structure

```tsx
<form onSubmit={handleSubmit} className="space-y-4">
  {/* Input groups */}
  <div className="grid gap-4 sm:grid-cols-3">
    <Select>...</Select>
    <Select>...</Select>
    <Select>...</Select>
  </div>

  {/* Collapsible sections */}
  <div>
    <button
      type="button"
      onClick={() => setShowSection(!showSection)}
      className="flex items-center gap-2"
    >
      {showSection ? <ChevronUp /> : <ChevronDown />}
      Section Title
    </button>
    {showSection && <div className="mt-2 rounded-lg border p-4">{/* Section content */}</div>}
  </div>

  {/* Submit button */}
  <button
    type="submit"
    disabled={isLoading}
    className="w-full rounded-lg bg-verdigris px-6 py-3 text-powder"
  >
    {isLoading ? 'Generating...' : 'Generate'}
  </button>
</form>
```

### Checkbox Groups

```tsx
{
  options.map((option) => (
    <div key={option.value} className="flex items-center space-x-2">
      <Checkbox
        id={option.value}
        checked={selectedItems.includes(option.value)}
        onCheckedChange={(checked) => {
          setSelectedItems((prev) =>
            checked ? [...prev, option.value] : prev.filter((item) => item !== option.value)
          )
        }}
      />
      <label htmlFor={option.value}>{option.label}</label>
    </div>
  ))
}
```

---

## Navigation Integration

### Adding a New Tool to Navigation

1. **Add route to `config/navigation.ts`:**

```typescript
{
  href: '/tool-name',
  label: 'Tool Name',
  description: 'Brief description for the navigation tooltip.',
}
```

2. **Create page at `app/tool-name/page.tsx`**

3. **Add SEO config to `lib/seoConfigs.ts`**

4. **Add to sitemap in `app/sitemap.ts`**

---

## Testing

### Test File Naming

- Component tests: `[Component].test.tsx`
- API tests: `route.test.ts`
- Utility tests: `[util].test.ts`

### API Route Test Pattern

```typescript
import { POST } from './route'

describe('API Endpoint', () => {
  it('should generate successfully with valid input', async () => {
    const request = new Request('http://localhost:3000/api/endpoint', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ validConfig }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data).toHaveProperty('expectedField')
  })

  it('should handle invalid input', async () => {
    const request = new Request('http://localhost:3000/api/endpoint', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ invalidConfig }),
    })

    const response = await POST(request)
    expect(response.status).toBe(500)
  })
})
```

---

## Implementation Checklist

When creating a new tool, ensure:

### Files Created

- [ ] `components/[ToolName].tsx` - Main component
- [ ] `app/[tool-name]/page.tsx` - Page component
- [ ] `app/api/[endpoint]/route.ts` - API handler
- [ ] `lib/[toolName]Generator.ts` - Business logic
- [ ] `lib/[toolName]Constants.ts` - Configuration
- [ ] `types/[feature].ts` - Type definitions
- [ ] `app/api/[endpoint]/route.test.ts` - API tests

### Integrations

- [ ] SEO config added to `lib/seoConfigs.ts`
- [ ] Navigation entry in `config/navigation.ts`
- [ ] Sitemap entry in `app/sitemap.ts`
- [ ] TypeScript types exported from `types/`

### Styling

- [ ] Dark mode support throughout
- [ ] Responsive design (sm/md/lg breakpoints)
- [ ] Consistent color palette (paynes, verdigris, etc.)
- [ ] Proper spacing with Tailwind utilities
- [ ] Rounded corners (`rounded-lg` or `rounded-xl`)
- [ ] Shadow effects on cards (`shadow-lg`)

### Functionality

- [ ] Loading states implemented
- [ ] Error handling with user-friendly messages
- [ ] Form validation
- [ ] State resets when config changes
- [ ] `useCallback` for expensive operations
- [ ] Proper TypeScript typing throughout

### Testing

- [ ] API route tests written
- [ ] Edge cases covered
- [ ] Build succeeds (`pnpm build`)
- [ ] Lint passes (`pnpm lint`)

---

## Example: Creating a New Tool

### 1. Define Types

```typescript
// types/corewarmup.ts
export type WarmupIntensity = 'light' | 'moderate' | 'intense'

export interface CoreWarmupConfig {
  intensity: WarmupIntensity
  duration: number
  equipment: string[]
}

export interface GeneratedCoreWarmup {
  exercises: Array<{
    name: string
    duration: number
    instructions: string
  }>
  totalTime: number
}
```

### 2. Create Constants

```typescript
// lib/coreWarmupConstants.ts
export const CORE_WARMUP_CONFIG = {
  intensityOptions: [
    { value: 'light' as const, label: 'Light' },
    { value: 'moderate' as const, label: 'Moderate' },
    { value: 'intense' as const, label: 'Intense' },
  ],
  durationOptions: [
    { value: 5, label: '5 minutes' },
    { value: 10, label: '10 minutes' },
    { value: 15, label: '15 minutes' },
  ],
}
```

### 3. Create Generator Logic

```typescript
// lib/coreWarmupGenerator.ts
import { CoreWarmupConfig, GeneratedCoreWarmup } from '@/types/corewarmup'

export function generateCoreWarmup(config: CoreWarmupConfig): GeneratedCoreWarmup {
  // Business logic here
  return {
    exercises: [...],
    totalTime: config.duration,
  }
}
```

### 4. Create API Route

```typescript
// app/api/corewarmup/route.ts
import { NextResponse } from 'next/server'
import { generateCoreWarmup } from '@/lib/coreWarmupGenerator'
import { CoreWarmupConfig } from '@/types/corewarmup'

export async function POST(request: Request) {
  try {
    const config: CoreWarmupConfig = await request.json()
    const warmup = generateCoreWarmup(config)
    return NextResponse.json(warmup)
  } catch (err) {
    console.error('Error:', err)
    return NextResponse.json({ error: 'Failed' }, { status: 500 })
  }
}
```

### 5. Create Component

```typescript
// components/CoreWarmupGenerator.tsx
'use client'

import React, { useState, useCallback } from 'react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { CoreWarmupConfig, GeneratedCoreWarmup, WarmupIntensity } from '@/types/corewarmup'
import { CORE_WARMUP_CONFIG } from '@/lib/coreWarmupConstants'

const CoreWarmupGenerator: React.FC = () => {
  const [intensity, setIntensity] = useState<WarmupIntensity>('moderate')
  const [duration, setDuration] = useState<number>(10)
  const [warmup, setWarmup] = useState<GeneratedCoreWarmup | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleGenerate = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const response = await fetch('/api/corewarmup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ intensity, duration, equipment: [] }),
      })

      const data = await response.json()
      setWarmup(data)
    } catch (err) {
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }, [intensity, duration])

  return (
    <div className="rounded-xl bg-white p-4 shadow-lg dark:bg-gray-800">
      <form onSubmit={handleGenerate} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Select value={intensity} onValueChange={(val) => setIntensity(val as WarmupIntensity)}>
            <SelectTrigger className="rounded-lg text-paynes dark:bg-gray-700">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-lg border-verdigris bg-powder">
              {CORE_WARMUP_CONFIG.intensityOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={duration.toString()} onValueChange={(val) => setDuration(Number(val))}>
            <SelectTrigger className="rounded-lg text-paynes dark:bg-gray-700">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-lg border-verdigris bg-powder">
              {CORE_WARMUP_CONFIG.durationOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value.toString()}>{opt.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full rounded-lg bg-verdigris px-6 py-3 text-powder hover:bg-verdigris/90"
        >
          {isLoading ? 'Generating...' : 'Generate Warmup'}
        </button>
      </form>

      {warmup && (
        <div className="mt-6 space-y-4">
          {warmup.exercises.map((exercise, idx) => (
            <div key={idx} className="rounded-lg border border-verdigris p-4">
              <h3 className="font-bold text-paynes">{exercise.name}</h3>
              <p className="text-sm text-gray-600">{exercise.duration}s</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default CoreWarmupGenerator
```

### 6. Create Page

```typescript
// app/core-warmup/page.tsx
import React from 'react'
import CoreWarmupGenerator from '@/components/CoreWarmupGenerator'
import { PageTitle } from '@/components/ui/page-title'
import { seoConfigs } from '@/lib/seoConfigs'

export const metadata = seoConfigs.coreWarmup

export default function CoreWarmupPage() {
  return (
    <div className="mx-auto max-w-[95%] space-y-6 py-8 sm:max-w-2xl">
      <PageTitle title="Core Warmup Generator" />
      <CoreWarmupGenerator />
    </div>
  )
}
```

### 7. Add SEO Config

```typescript
// In lib/seoConfigs.ts
coreWarmup: getSEOTags({
  title: 'Core Warmup Generator | Activation Exercises Free',
  description: 'Generate core activation warmups...',
  keywords: ['core warmup', 'activation exercises', ...],
  canonicalUrlRelative: '/core-warmup',
}),
```

### 8. Add to Navigation

```typescript
// In config/navigation.ts
{
  href: '/core-warmup',
  label: 'Core Warmup',
  description: 'Generate core activation exercises',
}
```

---

## Common Pitfalls to Avoid

1. **Missing Dark Mode** - Always add dark: variants
2. **Hardcoded Colors** - Use theme colors (verdigris, paynes, etc.)
3. **No Loading States** - Always show loading feedback
4. **Poor Error Handling** - Catch and display errors gracefully
5. **Missing Types** - TypeScript everything
6. **No Responsive Design** - Test on mobile, tablet, desktop
7. **Forgetting SEO** - Add metadata, sitemap, navigation
8. **No Tests** - Write tests for API routes at minimum

---

## Questions?

When in doubt, reference existing implementations:

- **Simple tool**: `DeckOfCardsWorkoutGenerator.tsx`
- **Complex tool**: `WorkoutGenerator.tsx`
- **API pattern**: `app/api/workouts/route.ts`
- **Modal pattern**: `HyroxTransitionModal.tsx`
