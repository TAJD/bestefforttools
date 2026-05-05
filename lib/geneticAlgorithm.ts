import { HyroxExercise, WorkoutSolution } from '../types/hyrox'

interface Chromosome {
  rounds: number
  multipliers: number[]
  fitness: number
}

export interface GAConfig {
  populationSize: number
  maxGenerations: number
  mutationRate: number
  tournamentSize: number
  elitismCount: number
  earlyStoppingGenerations: number
  fitnessThreshold: number
  timeDeviationWeight: number
  balanceScoreWeight: number
  rng: () => number
}

export const DEFAULT_GA_CONFIG: GAConfig = {
  populationSize: 100,
  maxGenerations: 200,
  mutationRate: 0.05,
  tournamentSize: 3,
  elitismCount: 2,
  earlyStoppingGenerations: 20,
  fitnessThreshold: 10,
  timeDeviationWeight: 1.0,
  balanceScoreWeight: 0.5,
  // cofferdam-ignore: Refactor.HyroxRng: default RNG factory — this is the canonical injection point
  rng: () => Math.random(),
}

function timePerDistance(exercise: HyroxExercise): number {
  return exercise.timePerStandardMeasure / exercise.standardMeasure
}

function calculateRoundTime(
  exercises: HyroxExercise[],
  multipliers: number[],
  fixedSecondsPerRound: number
): number {
  return (
    fixedSecondsPerRound +
    exercises.reduce(
      (acc, exercise, i) =>
        acc + timePerDistance(exercise) * exercise.standardMeasure * multipliers[i],
      0
    )
  )
}

function calculateBalanceScore(multipliers: number[]): number {
  const avg = multipliers.reduce((a, b) => a + b, 0) / multipliers.length
  return multipliers.reduce((acc, m) => acc + Math.abs(m - avg), 0)
}

function calculateFitness(
  chromosome: Omit<Chromosome, 'fitness'>,
  exercises: HyroxExercise[],
  targetSeconds: number,
  fixedSecondsPerRound: number,
  config: GAConfig
): number {
  const { rounds, multipliers } = chromosome
  const totalTime = calculateRoundTime(exercises, multipliers, fixedSecondsPerRound) * rounds
  const timeDeviation = Math.abs(totalTime - targetSeconds)
  const balanceScore = calculateBalanceScore(multipliers)
  return timeDeviation * config.timeDeviationWeight + balanceScore * config.balanceScoreWeight
}

function createRandomChromosome(
  exercises: HyroxExercise[],
  maxRounds: number,
  rng: () => number
): Omit<Chromosome, 'fitness'> {
  const rounds = Math.floor(rng() * maxRounds) + 1
  const multipliers = exercises.map((exercise) => Math.floor(rng() * exercise.upperLimit) + 1)
  return { rounds, multipliers }
}

function tournamentSelection(population: Chromosome[], config: GAConfig): Chromosome {
  let best: Chromosome | null = null
  for (let i = 0; i < config.tournamentSize; i++) {
    const individual = population[Math.floor(config.rng() * population.length)]
    if (best === null || individual.fitness < best.fitness) {
      best = individual
    }
  }
  return best!
}

function crossover(
  parent1: Chromosome,
  parent2: Chromosome,
  rng: () => number
): Omit<Chromosome, 'fitness'> {
  const crossoverPoint = Math.floor(rng() * parent1.multipliers.length)
  const childMultipliers = [
    ...parent1.multipliers.slice(0, crossoverPoint),
    ...parent2.multipliers.slice(crossoverPoint),
  ]
  const childRounds = rng() < 0.5 ? parent1.rounds : parent2.rounds
  return { rounds: childRounds, multipliers: childMultipliers }
}

function mutate(
  chromosome: Omit<Chromosome, 'fitness'>,
  exercises: HyroxExercise[],
  maxRounds: number,
  config: GAConfig
): Omit<Chromosome, 'fitness'> {
  const { rng, mutationRate } = config
  let { rounds } = chromosome
  if (rng() < mutationRate) {
    rounds = Math.floor(rng() * maxRounds) + 1
  }
  const multipliers = chromosome.multipliers.map((m, i) =>
    rng() < mutationRate ? Math.floor(rng() * exercises[i].upperLimit) + 1 : m
  )
  return { rounds, multipliers }
}

/**
 * Run the genetic algorithm to find a workout matching the target time.
 *
 * @param fixedSecondsPerRound Constant seconds added to every round (e.g. rest
 *   period, primary exercise time). The GA optimizes exercise multipliers and
 *   round count so that `(fixedSecondsPerRound + variableExerciseTime) * rounds`
 *   approaches `targetTimeMinutes * 60`.
 */
export function solveWithGeneticAlgorithm(
  exercises: HyroxExercise[],
  targetTimeMinutes: number,
  fixedSecondsPerRound: number,
  maxRounds: number,
  configOverrides: Partial<GAConfig> = {}
): WorkoutSolution {
  const config: GAConfig = { ...DEFAULT_GA_CONFIG, ...configOverrides }
  const targetSeconds = targetTimeMinutes * 60

  let population: Chromosome[] = []
  for (let i = 0; i < config.populationSize; i++) {
    const individual = createRandomChromosome(exercises, maxRounds, config.rng)
    const fitness = calculateFitness(
      individual,
      exercises,
      targetSeconds,
      fixedSecondsPerRound,
      config
    )
    population.push({ ...individual, fitness })
  }

  let bestSolution: Chromosome | null = null
  let generationsWithoutImprovement = 0
  let convergedAtGeneration: number | undefined

  for (let generation = 0; generation < config.maxGenerations; generation++) {
    population.sort((a, b) => a.fitness - b.fitness)

    if (bestSolution === null || population[0].fitness < bestSolution.fitness) {
      bestSolution = population[0]
      generationsWithoutImprovement = 0
    } else {
      generationsWithoutImprovement++
    }

    if (generationsWithoutImprovement >= config.earlyStoppingGenerations) {
      convergedAtGeneration = generation
      break
    }
    if (bestSolution.fitness < config.fitnessThreshold) {
      convergedAtGeneration = generation
      break
    }

    const newPopulation: Chromosome[] = []
    for (let i = 0; i < config.elitismCount; i++) {
      newPopulation.push(population[i])
    }

    while (newPopulation.length < config.populationSize) {
      const parent1 = tournamentSelection(population, config)
      const parent2 = tournamentSelection(population, config)
      let child = crossover(parent1, parent2, config.rng)
      child = mutate(child, exercises, maxRounds, config)
      const fitness = calculateFitness(
        child,
        exercises,
        targetSeconds,
        fixedSecondsPerRound,
        config
      )
      newPopulation.push({ ...child, fitness })
    }

    population = newPopulation
  }

  const finalBest = population.sort((a, b) => a.fitness - b.fitness)[0]
  const totalTime =
    calculateRoundTime(exercises, finalBest.multipliers, fixedSecondsPerRound) * finalBest.rounds

  return {
    rounds: finalBest.rounds,
    multipliers: finalBest.multipliers,
    totalTime,
    timeDeviation: Math.abs(totalTime - targetSeconds),
    balanceScore: calculateBalanceScore(finalBest.multipliers),
    convergedAtGeneration,
    converged: convergedAtGeneration !== undefined,
  }
}
