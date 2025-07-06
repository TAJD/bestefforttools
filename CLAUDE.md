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

## Architecture Overview

This is a Next.js 15 fitness app called "Best Effort Tools" that generates randomized workouts. The architecture follows Next.js App Router patterns with these key components:

### Core Workout Generation System

- **Workout Generator**: Main component (`components/WorkoutGenerator.tsx`) that provides UI for configuring and generating workouts
- **Workout Engine**: Core logic in `lib/workoutGenerator.ts` that creates randomized workouts based on focus, type, equipment, and time constraints
- **Exercise Database**: Static exercise data in `lib/workoutConstants.ts` with equipment, modality, and timing metadata

### Specialized HYROX System

- **HYROX Generator**: Specialized component (`components/HyroxWorkoutGenerator.tsx`) for HYROX-specific workouts
- **HYROX Engine**: Complex optimization algorithm in `lib/hyroxWorkoutGenerator.ts` that uses mathematical optimization to create balanced workouts matching target times
- **HYROX Database**: Competition-specific exercise data in `lib/hyroxExerciseData.ts`

### API Layer

- **Workout API**: `/api/workouts/route.ts` - RESTful endpoint for generating standard workouts
- **HYROX API**: `/api/hyroxworkouts/route.ts` - Specialized endpoint for HYROX workout generation
- Both APIs include comprehensive test coverage in corresponding `.test.ts` files

### Additional Features

- **Deck of Cards**: Alternative workout generator (`components/DeckOfCardsWorkoutGenerator.tsx`) using card-based exercise selection
- **Feedback System**: User feedback collection via `/api/feedback/route.ts`
- **SEO Optimization**: Structured data, sitemaps, and SEO utilities in `lib/seo.ts`

### Technical Stack

- **Frontend**: Next.js 15 with App Router, React 19, TypeScript
- **Styling**: Tailwind CSS with custom color palette, shadcn/ui components
- **Forms**: React Hook Form with Zod validation
- **Testing**: Vitest with React Testing Library
- **Fonts**: Custom Optima font family loaded via next/font

### Key Configuration

- **Config**: Centralized app configuration in `config.ts`
- **Navigation**: Menu structure defined in `config/navigation.ts`
- **Types**: TypeScript definitions split into domain-specific files (`types/workouts.ts`, `types/hyrox.ts`, etc.)

The app emphasizes responsive design and provides three distinct workout generation modes: standard workouts, HYROX training, and deck-of-cards style workouts.
