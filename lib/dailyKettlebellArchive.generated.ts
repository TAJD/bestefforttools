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
      vocabVersion: 5,
    },
    complex: {
      name: 'The Fresh Rain Stack',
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
            id: 'swing-snatch',
            name: 'Swing snatch',
            from: 'hang',
            to: 'overhead',
            drive: 'ballistic',
            action: 'transition',
            family: 'snatch',
            gripCost: 3,
            technicalDemand: 3,
            relativeCostPerUnit: 1.7,
            doublesCompatible: true,
          },
          displayName: 'Swing snatch',
          descendTo: 'hang',
          amount: 7,
          unit: 'reps',
        },
        {
          movement: {
            id: 'overhead-squat',
            name: 'Overhead squat',
            from: 'overhead',
            to: 'overhead',
            drive: 'squat',
            action: 'squat',
            gripCost: 2,
            technicalDemand: 3,
            relativeCostPerUnit: 1.9,
            doublesCompatible: true,
          },
          displayName: 'Overhead squat',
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
          position: 'overhead',
          stepIndex: 1,
        },
        {
          position: 'overhead',
          stepIndex: 2,
        },
        {
          position: 'ground',
          stepIndex: null,
        },
      ],
      metrics: {
        relativeLoad: 34.5,
        gripIndex: 49,
        drivePatterns: ['ballistic', 'squat'],
        ballisticCount: 2,
        peak: 'overhead',
      },
      warnings: [
        '2 ballistics land here. Swing, clean, snatch and high pull are one hip drive at different heights, so the posterior-chain cost stacks even though the movements read as varied.',
        'Bell weight is capped by the weakest link — the whole complex runs at the load of the hardest single movement in it.',
        'Contains a high-skill movement. Technique degrades before strength does — stop the set when the shape goes, not when the reps run out.',
      ],
    },
    generatedAt: '2026-10-04T21:30:49.139Z',
    generatorVersion: '5',
  },
}
