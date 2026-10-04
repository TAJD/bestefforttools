import type { DailyKettlebellSnapshot } from './dailyKettlebellArchive'

export const DAILY_KETTLEBELL_SNAPSHOTS: Record<string, DailyKettlebellSnapshot> = {
  '2026-10-04': {
    dateKey: '2026-10-04',
    seed: 'qy9k5m',
    setup: {
      bells: 'double',
      length: 3,
      repScheme: 'descending',
      baseReps: 8,
      exclude: [],
      seed: 'qy9k5m',
      vocabVersion: 4,
    },
    complex: {
      name: 'The Cold Briar Eyrie',
      steps: [
        {
          movement: {
            id: 'vertical-clean',
            name: 'Vertical clean',
            from: 'ground',
            to: 'rack',
            drive: 'ballistic',
            action: 'transition',
            family: 'clean',
            gripCost: 2,
            technicalDemand: 2,
            relativeCostPerUnit: 1.4,
            doublesCompatible: true,
          },
          displayName: 'Vertical clean',
          descendTo: null,
          amount: 8,
          unit: 'reps',
        },
        {
          movement: {
            id: 'thruster',
            name: 'Thruster',
            from: 'rack',
            to: 'overhead',
            drive: 'squat',
            action: 'transition',
            gripCost: 1,
            technicalDemand: 2,
            relativeCostPerUnit: 1.7,
            doublesCompatible: true,
          },
          displayName: 'Thruster',
          descendTo: null,
          amount: 7,
          unit: 'reps',
        },
        {
          movement: {
            id: 'bulgarian-split-squat',
            name: 'Bulgarian split squat',
            from: 'rack',
            to: 'rack',
            drive: 'squat',
            action: 'lunge',
            gripCost: 1,
            technicalDemand: 2,
            relativeCostPerUnit: 1.5,
            doublesCompatible: true,
          },
          displayName: 'Bulgarian split squat',
          descendTo: 'rack',
          amount: 6,
          unit: 'reps',
        },
      ],
      trail: [
        {
          position: 'ground',
          stepIndex: null,
        },
        {
          position: 'rack',
          stepIndex: 0,
        },
        {
          position: 'overhead',
          stepIndex: 1,
        },
        {
          position: 'rack',
          stepIndex: null,
        },
        {
          position: 'rack',
          stepIndex: 2,
        },
        {
          position: 'ground',
          stepIndex: null,
        },
      ],
      metrics: {
        relativeLoad: 32.1,
        gripIndex: 29,
        drivePatterns: ['ballistic', 'squat'],
        ballisticCount: 1,
        peak: 'overhead',
      },
      warnings: [
        'Bell weight is capped by the weakest link — the whole complex runs at the load of the hardest single movement in it.',
      ],
    },
    generatedAt: '2026-10-04T21:15:16.562Z',
    generatorVersion: '4',
  },
}
