# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

- `pnpm dev` - Run development server with Turbopack
- `pnpm build` - Build production application
- `pnpm lint` - Run ESLint
- `pnpm format` - Format code with Prettier
- `pnpm test` - Run tests with Vitest
- `pnpm test:cov` - Run tests with coverage
- `pnpm check` - Run all checks (lint, test, build) sequentially

## SEO Analysis Tools

The project includes custom SEO analysis tools for auditing blog posts and live pages.

### Local Blog Analysis

```bash
pnpm seo [slug]
```

Analyzes blog posts from local MDX files in `content/blog/`. Runs 32 checks across 7 categories:

- **Meta**: Title length, description length, keywords
- **Content**: Word count, heading structure, internal/external links, image alt text
- **Structure**: Slug format, URL structure
- **Technical**: Canonical URLs, sitemap inclusion, robots.txt, broken links
- **Social**: OpenGraph readiness, Twitter Card readiness
- **Schema**: BlogPosting schema, breadcrumb schema, FAQ/HowTo opportunities
- **Readability**: Sentence length, paragraph length, passive voice usage

Examples:

```bash
pnpm seo                    # Analyze all blog posts
pnpm seo work-capacity      # Analyze specific post by slug
```

### Live Site Analysis

```bash
pnpm seo:live [url]
```

Fetches and analyzes live pages from the deployed site via sitemap.xml. Validates actual rendered HTML including:

- Meta tags and OpenGraph tags from HTTP responses
- JSON-LD structured data presence
- Canonical URL correctness
- HTTP status codes (catches 404s)

Examples:

```bash
pnpm seo:live                           # Analyze all pages from sitemap
pnpm seo:live https://ironvolume.com/blog/work-capacity  # Analyze specific URL
```

### SEO Configuration

- **Page SEO configs**: `lib/seoConfigs.ts` - Keywords and metadata per page
- **Structured data**: `lib/structuredData.ts` - JSON-LD schema generators
- **SEO utilities**: `lib/seo.ts` - Core SEO tag generation
- **Analyzer engine**: `lib/seoAnalyzer.ts` - All 32 SEO check functions

## Architecture Overview

This is a Next.js 15 fitness app called "Iron Volume" that generates randomized workouts. The architecture follows Next.js App Router patterns with these key components:

### Core Workout Generation System

- **Workout Generator**: Main component (`components/WorkoutGenerator.tsx`) that provides UI for configuring and generating workouts
- **Workout Engine**: Core logic in `lib/workoutGenerator.ts` that creates randomized workouts based on focus, type, equipment, and time constraints
- **Exercise Database**: Static exercise data in `lib/workoutConstants.ts` with equipment, modality, and timing metadata

### Specialized HYROX System

- **HYROX Transition Modal**: Specialized component (`components/HyroxTransitionModal.tsx`) for race-specific transition training
- **HYROX Generic Modal**: Flexible component (`components/HyroxGenericModal.tsx`) for custom HYROX workout combinations
- **HYROX Engine**: Complex optimization algorithm in `lib/hyroxWorkoutGenerator.ts` that uses mathematical optimization to create balanced workouts matching target times
- **Genetic Algorithm**: Advanced optimization system (`lib/geneticAlgorithm.ts`) for population-based workout generation with fitness scoring
- **HYROX Database**: Competition-specific exercise data in `lib/hyroxExerciseData.ts`

### API Layer

- **Workout API**: `/api/workouts/route.ts` - RESTful endpoint for generating standard workouts
- **HYROX Transition API**: `/api/hyroxworkouts/route.ts` - Specialized endpoint for HYROX transition workouts
- **HYROX Generic API**: `/api/hyroxgeneric/route.ts` - Endpoint for custom HYROX workout combinations
- All APIs include comprehensive test coverage in corresponding `.test.ts` files

### Additional Features

- **Deck of Cards**: Alternative workout generator (`components/DeckOfCardsWorkoutGenerator.tsx`) using card-based exercise selection
- **Feedback System**: User feedback collection via `/api/feedback/route.ts` with Notion integration
- **SEO Optimization**: Comprehensive SEO system with structured data (`lib/structuredData.ts`), page-specific configs (`lib/seoConfigs.ts`), and utilities (`lib/seo.ts`)
- **Interactive Tutorial System**: Multi-step guided tours (`components/InteractiveTutorial.tsx`) with progress tracking and localStorage integration
- **Help System**: Context-sensitive help tooltips (`components/HelpTooltip.tsx`) with click-to-pin functionality
- **Quick Start Guide**: Collapsible educational content (`components/QuickStartGuide.tsx`) for new users

### Technical Stack

- **Frontend**: Next.js 15 with App Router, React 19, TypeScript
- **Styling**: Tailwind CSS with custom color palette, shadcn/ui components
- **Theme System**: Complete dark/light mode implementation with next-themes and system preference detection
- **Forms**: React Hook Form with Zod validation, enhanced with `FormFieldHelper.tsx`
- **Testing**: Vitest with React Testing Library, comprehensive test coverage including API routes
- **Fonts**: Custom Optima font family loaded via next/font
- **Optimization**: Genetic algorithms for advanced workout generation and balancing

### Key Configuration

- **Config**: Centralized app configuration in `config.ts`
- **Navigation**: Menu structure defined in `config/navigation.ts`
- **Types**: TypeScript definitions split into domain-specific files (`types/workouts.ts`, `types/hyrox.ts`, etc.)
- **SEO Config**: Page-specific SEO configurations in `lib/seoConfigs.ts`
- **Structured Data**: Comprehensive schema markup in `lib/structuredData.ts`

### UI Component Library

The project uses shadcn/ui components with Radix UI primitives. All UI components are located in `components/ui/` and can be imported from a single barrel export:

```typescript
import { Button, Card, Dialog, Input, Select } from '@/components/ui'
```

**Available Components:**

| Component        | Description                                                                                  |
| ---------------- | -------------------------------------------------------------------------------------------- |
| `Badge`          | Status indicators with variant support                                                       |
| `Button`         | Primary action element with variants (default, destructive, outline, secondary, ghost, link) |
| `Card`           | Container with CardHeader, CardTitle, CardDescription, CardContent, CardFooter               |
| `Checkbox`       | Toggle input built on Radix UI                                                               |
| `Dialog`         | Modal dialogs with DialogTrigger, DialogContent, DialogHeader, DialogFooter                  |
| `DropdownMenu`   | Contextual menus with full keyboard navigation                                               |
| `Form`           | React Hook Form integration with FormField, FormItem, FormLabel, FormControl, FormMessage    |
| `Input`          | Text input field                                                                             |
| `Label`          | Form label component                                                                         |
| `NavigationMenu` | Site navigation with dropdown support                                                        |
| `PageTitle`      | Styled page header component                                                                 |
| `Select`         | Dropdown select with SelectTrigger, SelectContent, SelectItem                                |
| `Switch`         | Toggle switch input                                                                          |
| `Textarea`       | Multi-line text input                                                                        |
| `Toast/Toaster`  | Notification system                                                                          |

**Component Patterns:**

- All components use `cn()` utility from `@/lib/utils` for className merging
- Components support `className` prop for customization
- Most components use `React.forwardRef` for ref forwarding
- Variants are defined using `class-variance-authority` (cva)

The app emphasizes responsive design and provides three distinct workout generation modes: standard workouts, HYROX training (with both transition and generic modes), and deck-of-cards style workouts. Advanced features include genetic algorithm optimization, comprehensive tutorial systems, and extensive SEO infrastructure for content marketing.
