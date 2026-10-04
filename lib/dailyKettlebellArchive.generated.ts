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
      vocabVersion: 3,
    },
    complex: {
      name: 'The Rough Cliff Winch',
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
            id: 'sldl',
            name: 'Stiff-leg deadlift',
            from: 'hang',
            to: 'hang',
            drive: 'grind',
            action: 'hinge',
            gripCost: 2,
            technicalDemand: 1,
            relativeCostPerUnit: 1.1,
            doublesCompatible: true,
          },
          displayName: 'Stiff-leg deadlift',
          descendTo: 'hang',
          amount: 7,
          unit: 'reps',
        },
        {
          movement: {
            id: 'bent-row',
            name: 'Bent row',
            from: 'hang',
            to: 'hang',
            drive: 'grind',
            action: 'pull',
            gripCost: 3,
            technicalDemand: 1,
            relativeCostPerUnit: 1.2,
            doublesCompatible: true,
          },
          displayName: 'Bent row',
          descendTo: null,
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
          position: 'hang',
          stepIndex: null,
        },
        {
          position: 'hang',
          stepIndex: 1,
        },
        {
          position: 'hang',
          stepIndex: 2,
        },
        {
          position: 'ground',
          stepIndex: null,
        },
      ],
      metrics: {
        relativeLoad: 26.1,
        gripIndex: 48,
        drivePatterns: ['ballistic', 'grind'],
        ballisticCount: 1,
        peak: 'rack',
      },
      warnings: [
        'Bell weight is capped by the weakest link — the whole complex runs at the load of the hardest single movement in it.',
      ],
    },
    generatedAt: '2026-10-04T20:59:23.770Z',
    generatorVersion: '3',
  },
}
