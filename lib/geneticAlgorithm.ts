import { HyroxExercise, WorkoutSolution } from '../types/hyrox'

// Represents a single workout solution in the population
interface Chromosome {
  rounds: number
  multipliers: number[]
  fitness: number
}

// --- GA Parameters ---
const POPULATION_SIZE = 100
const MAX_GENERATIONS = 200
const MUTATION_RATE = 0.05
const TOURNAMENT_SIZE = 3
const ELITISM_COUNT = 2 // Keep the top N individuals
const EARLY_STOPPING_GENERATIONS = 20 // Stop if no improvement for this many generations
const FITNESS_THRESHOLD = 10 // Stop if fitness is below this threshold (within ~10 seconds of target)

/**
 * Calculates the fitness of a given chromosome.
 * A lower fitness score is better.
 */
function calculateFitness(
  chromosome: Omit<Chromosome, 'fitness'>,
  exercises: HyroxExercise[],
  targetSeconds: number,
  estimatedTimePerPrimaryExercise: number
): number {
  const { rounds, multipliers } = chromosome

  const timePerDistance = (exercise: HyroxExercise): number =>
    exercise.timePerStandardMeasure / exercise.standardMeasure

  const calculateRoundTime = (): number => {
    return (
      estimatedTimePerPrimaryExercise +
      exercises.reduce((acc, exercise, i) => {
        return acc + timePerDistance(exercise) * exercise.standardMeasure * multipliers[i]
      }, 0)
    )
  }

  const calculateBalanceScore = (): number => {
    const avg = multipliers.reduce((a, b) => a + b, 0) / multipliers.length
    return multipliers.reduce((acc, m) => acc + Math.abs(m - avg), 0)
  }

  const roundTime = calculateRoundTime()
  const totalTime = roundTime * rounds
  const timeDeviation = Math.abs(totalTime - targetSeconds)
  const balanceScore = calculateBalanceScore()

  // Weighted fitness function - weights can be tuned
  const timeDeviationWeight = 1.0
  const balanceScoreWeight = 0.5

  return timeDeviation * timeDeviationWeight + balanceScore * balanceScoreWeight
}

/**
 * Creates a single random chromosome.
 */
function createRandomChromosome(
  exercises: HyroxExercise[],
  maxRounds: number
): Omit<Chromosome, 'fitness'> {
  const rounds = Math.floor(Math.random() * maxRounds) + 1
  const multipliers = exercises.map((exercise) => {
    return Math.floor(Math.random() * exercise.upperLimit) + 1
  })
  return { rounds, multipliers }
}

/**
 * Selects a parent from the population using tournament selection.
 */
function tournamentSelection(population: Chromosome[]): Chromosome {
  let best: Chromosome | null = null
  for (let i = 0; i < TOURNAMENT_SIZE; i++) {
    const randomIndex = Math.floor(Math.random() * population.length)
    const individual = population[randomIndex]
    if (best === null || individual.fitness < best.fitness) {
      best = individual
    }
  }
  return best!
}

/**
 * Creates a new child chromosome by crossing over two parents.
 */
function crossover(parent1: Chromosome, parent2: Chromosome): Omit<Chromosome, 'fitness'> {
  const crossoverPoint = Math.floor(Math.random() * parent1.multipliers.length)
  const childMultipliers = [
    ...parent1.multipliers.slice(0, crossoverPoint),
    ...parent2.multipliers.slice(crossoverPoint),
  ]

  // Inherit rounds from one parent randomly
  const childRounds = Math.random() < 0.5 ? parent1.rounds : parent2.rounds

  return {
    rounds: childRounds,
    multipliers: childMultipliers,
  }
}

/**
 * Mutates a chromosome by randomly changing its genes.
 */
function mutate(
  chromosome: Omit<Chromosome, 'fitness'>,
  exercises: HyroxExercise[],
  maxRounds: number
): Omit<Chromosome, 'fitness'> {
  let { rounds, multipliers } = chromosome

  if (Math.random() < MUTATION_RATE) {
    rounds = Math.floor(Math.random() * maxRounds) + 1
  }

  multipliers = multipliers.map((multiplier, i) => {
    if (Math.random() < MUTATION_RATE) {
      return Math.floor(Math.random() * exercises[i].upperLimit) + 1
    }
    return multiplier
  })

  return { rounds, multipliers }
}

/**
 * The main function to run the genetic algorithm.
 */
export function solveWithGeneticAlgorithm(
  exercises: HyroxExercise[],
  targetTimeMinutes: number,
  estimatedTimePerPrimaryExercise: number,
  maxRounds: number
): WorkoutSolution {
  const targetSeconds = targetTimeMinutes * 60

  // 1. Initialization
  let population: Chromosome[] = []
  for (let i = 0; i < POPULATION_SIZE; i++) {
    const individual = createRandomChromosome(exercises, maxRounds)
    const fitness = calculateFitness(
      individual,
      exercises,
      targetSeconds,
      estimatedTimePerPrimaryExercise
    )
    population.push({ ...individual, fitness })
  }

  let bestSolution: Chromosome | null = null
  let generationsWithoutImprovement = 0
  let convergedAtGeneration: number | undefined = undefined

  // 2. Evolution Loop
  for (let generation = 0; generation < MAX_GENERATIONS; generation++) {
    population.sort((a, b) => a.fitness - b.fitness)

    if (bestSolution === null || population[0].fitness < bestSolution.fitness) {
      bestSolution = population[0]
      generationsWithoutImprovement = 0
    } else {
      generationsWithoutImprovement++
    }

    // Early stopping: converged if no improvement for EARLY_STOPPING_GENERATIONS
    // or if fitness is below threshold (good enough solution found)
    if (generationsWithoutImprovement >= EARLY_STOPPING_GENERATIONS) {
      convergedAtGeneration = generation
      break
    }
    if (bestSolution && bestSolution.fitness < FITNESS_THRESHOLD) {
      convergedAtGeneration = generation
      break
    }

    const newPopulation: Chromosome[] = []

    // Elitism: carry over the best individuals
    for (let i = 0; i < ELITISM_COUNT; i++) {
      newPopulation.push(population[i])
    }

    // Create the rest of the new population
    while (newPopulation.length < POPULATION_SIZE) {
      // 3. Selection
      const parent1 = tournamentSelection(population)
      const parent2 = tournamentSelection(population)

      // 4. Crossover
      let child = crossover(parent1, parent2)

      // 5. Mutation
      child = mutate(child, exercises, maxRounds)

      const fitness = calculateFitness(
        child,
        exercises,
        targetSeconds,
        estimatedTimePerPrimaryExercise
      )
      newPopulation.push({ ...child, fitness })
    }

    population = newPopulation
  }

  // Return the best solution found
  const finalBest = population.sort((a, b) => a.fitness - b.fitness)[0]

  // Convert the best chromosome back to a WorkoutSolution
  const timePerDistance = (exercise: HyroxExercise): number =>
    exercise.timePerStandardMeasure / exercise.standardMeasure
  const roundTime =
    estimatedTimePerPrimaryExercise +
    exercises.reduce((acc, exercise, i) => {
      return acc + timePerDistance(exercise) * exercise.standardMeasure * finalBest.multipliers[i]
    }, 0)
  const totalTime = roundTime * finalBest.rounds

  // Calculate the actual balance score
  const avg = finalBest.multipliers.reduce((a, b) => a + b, 0) / finalBest.multipliers.length
  const balanceScore = finalBest.multipliers.reduce((acc, m) => acc + Math.abs(m - avg), 0)

  return {
    rounds: finalBest.rounds,
    multipliers: finalBest.multipliers,
    totalTime: totalTime,
    timeDeviation: Math.abs(totalTime - targetSeconds),
    balanceScore: balanceScore,
    convergedAtGeneration,
  }
}
