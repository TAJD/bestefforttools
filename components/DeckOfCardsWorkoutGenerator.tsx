'use client'

import React, { useCallback, useId, useState } from 'react'
import { encodeDeckSetup } from '@/lib/deckShareLink'
import type { ShareSpec } from '@/lib/sharePayload'
import { useWorkoutShare } from '@/lib/useWorkoutShare'
import { EXERCISES } from '@/lib/workoutConstants'
import { Button } from '@/components/ui/button'
import { FeedbackWidget } from '@/components/FeedbackWidget'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { WorkoutShareMenu } from '@/components/WorkoutShareMenu'
import { PlayingCard } from '@/types/DeckOfCards'

interface DeckOfCardsWorkoutGeneratorProps {
  initialExercises?: [string, string, string, string]
}

const DEFAULT_EXERCISES: [string, string, string, string] = [
  'Push-ups',
  'Squats',
  'Sit-ups',
  'Burpees',
]

const BODYWEIGHT_EXERCISE_NAMES = EXERCISES.filter(
  (exercise) => exercise.equipment === 'Body weight'
).map((exercise) => exercise.name)

const EXERCISE_NAMES = EXERCISES.map((exercise) => exercise.name)

const DeckOfCardsWorkoutGenerator: React.FC<DeckOfCardsWorkoutGeneratorProps> = ({
  initialExercises,
}) => {
  const [exercises, setExercises] = useState<string[]>(() => initialExercises ?? DEFAULT_EXERCISES)
  const exerciseListId = useId()
  const [isWorkoutStarted, setIsWorkoutStarted] = useState(false)
  const [currentCardIndex, setCurrentCardIndex] = useState(0)
  const [deck, setDeck] = useState<PlayingCard[]>([])
  const [workoutId, setWorkoutId] = useState(0)

  // Create and shuffle deck
  const initializeDeck = (): PlayingCard[] => {
    const suits = ['♠', '♥', '♣', '♦']
    const values = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']
    const newDeck: PlayingCard[] = []

    for (const suit of suits) {
      for (const value of values) {
        newDeck.push({ suit, value })
      }
    }

    // Fisher-Yates shuffle
    for (let i = newDeck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[newDeck[i], newDeck[j]] = [newDeck[j], newDeck[i]]
    }

    return newDeck
  }

  const handleExerciseChange = (index: number, value: string) => {
    const newExercises = [...exercises]
    newExercises[index] = value
    setExercises(newExercises)
  }

  const surpriseMe = () => {
    const pool = BODYWEIGHT_EXERCISE_NAMES.length >= 4 ? BODYWEIGHT_EXERCISE_NAMES : EXERCISE_NAMES
    const shuffled = [...pool].sort(() => Math.random() - 0.5)
    setExercises(shuffled.slice(0, 4))
  }

  const startWorkout = () => {
    const filledExercises = exercises.map((ex, i) => (ex.trim() === '' ? DEFAULT_EXERCISES[i] : ex))
    setExercises(filledExercises)
    setDeck(initializeDeck())
    setIsWorkoutStarted(true)
    setCurrentCardIndex(0)
    setWorkoutId((id) => id + 1)
  }

  const getRepCount = (value: string) => {
    if (value === 'A') return 15
    if (['K', 'Q', 'J'].includes(value)) return 10
    return parseInt(value)
  }

  const getExerciseForSuit = (suit: string) => {
    const suitIndex = ['♠', '♥', '♣', '♦'].indexOf(suit)
    return exercises[suitIndex]
  }

  const getSuitColor = (suit: string) => {
    return ['♥', '♦'].includes(suit) ? 'text-danger-text' : 'text-ink'
  }

  const nextCard = () => {
    if (currentCardIndex < deck.length - 1) {
      setCurrentCardIndex(currentCardIndex + 1)
    }
  }

  const resetWorkout = () => {
    setIsWorkoutStarted(false)
    setCurrentCardIndex(0)
    setDeck([])
  }

  const buildShareSpec = useCallback((): ShareSpec | null => {
    if (!exercises.every((ex) => ex.trim() !== '')) return null
    const labels = ['Spades ♠', 'Hearts ♥', 'Clubs ♣', 'Diamonds ♦']
    const rows = exercises.map((ex, i) => ({
      primary: labels[i],
      secondary: ex.trim(),
    }))
    const setupQs = encodeDeckSetup({
      exercises: exercises.map((e) => e.trim()) as [string, string, string, string],
    })
    return {
      card: {
        badge: 'DECK',
        eyebrow: '52 cards · 2-10 = face value · J/Q/K = 10 · A = 15',
        headline: 'Deck of Cards Workout',
        rows,
        footnote: 'Shuffle a deck — every card = exercise + reps',
        footerUrl: 'ironvolume.com/deckofcards',
      },
      textHeader: 'Deck of Cards Workout',
      textFooter: '2-10 = face value reps · J/Q/K = 10 reps · A = 15 reps · do 52 cards',
      buildLink: () => `${window.location.origin}/deckofcards?${setupQs}`,
      fileStem: `ironvolume-deck-${Date.now()}`,
    }
  }, [exercises])

  const share = useWorkoutShare(buildShareSpec)

  if (!isWorkoutStarted) {
    return (
      <Card className="mx-auto w-full max-w-md">
        <CardHeader>
          <CardTitle>Deck of Cards Workout</CardTitle>
          <CardDescription>Assign exercises to suits to begin your workout</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <datalist id={exerciseListId}>
            {EXERCISE_NAMES.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
          <Button
            type="button"
            onClick={surpriseMe}
            variant="outline"
            className="w-full"
            aria-label="Fill exercises with a random selection"
          >
            Surprise me
          </Button>
          {['Spades ♠', 'Hearts ♥', 'Clubs ♣', 'Diamonds ♦'].map((suit, index) => (
            <div key={suit} className="space-y-2">
              <Label htmlFor={`exercise-${index}`}>{suit}</Label>
              <Input
                id={`exercise-${index}`}
                list={exerciseListId}
                placeholder="Enter exercise"
                value={exercises[index]}
                onChange={(e) => handleExerciseChange(index, e.target.value)}
              />
            </div>
          ))}
          <div className="border-t-2 border-ink pt-4 dark:border-bone">
            <WorkoutShareMenu
              controller={share}
              disabled={!exercises.every((ex) => ex.trim() !== '')}
              variant="solid"
            />
          </div>
        </CardContent>
        <CardFooter>
          <Button onClick={startWorkout} className="w-full">
            Start Workout
          </Button>
        </CardFooter>
      </Card>
    )
  }

  const currentCard = deck[currentCardIndex]
  const isLastCard = currentCardIndex === deck.length - 1

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardHeader>
        {/* <CardTitle>Current Exercise</CardTitle> */}
        {/* <CardDescription>
          Card {currentCardIndex + 1} of {deck.length}
        </CardDescription> */}
      </CardHeader>
      <CardContent className="space-y-6 text-center">
        <div className="text-6xl font-bold">
          <span className={getSuitColor(currentCard.suit)}>
            {currentCard.value}
            {currentCard.suit}
          </span>
        </div>
        <div className="space-y-2">
          <div className="text-2xl font-semibold">{getExerciseForSuit(currentCard.suit)}</div>
          <div className="text-xl">{getRepCount(currentCard.value)} reps</div>
        </div>
      </CardContent>
      <CardFooter className="flex gap-2">
        <Button onClick={resetWorkout} variant="outline" className="w-1/2">
          Reset
        </Button>
        {!isLastCard ? (
          <Button onClick={nextCard} className="w-1/2">
            Next Card
          </Button>
        ) : (
          <Button onClick={resetWorkout} className="w-1/2">
            Finish Workout
          </Button>
        )}
      </CardFooter>
      <div className="px-6 pb-6">
        <FeedbackWidget key={workoutId} sourceUrl={buildShareSpec()?.buildLink()} />
      </div>
    </Card>
  )
}

export default DeckOfCardsWorkoutGenerator
