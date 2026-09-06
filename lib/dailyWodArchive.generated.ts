import type { DailyWodSnapshot } from './dailyWodArchive'

export const DAILY_WOD_SNAPSHOTS: Record<string, DailyWodSnapshot> = {
  '2026-08-03': {
    dateKey: '2026-08-03',
    seed: 'azc36w',
    setup: {
      format: 'amrap',
      exerciseIds: [6, 5],
      durationMinutes: 12,
      intervalSeconds: 60,
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      seed: 'azc36w',
    },
    workout: {
      format: 'amrap',
      durationMinutes: 12,
      prescriptions: [
        {
          name: 'Sandbag Lunges',
          amount: 25,
          unit: 'distance',
        },
        {
          name: 'Rowing',
          amount: 400,
          unit: 'distance',
        },
      ],
    },
    generatedAt: '2026-09-02T06:50:08.814Z',
    generatorVersion: '3',
  },
  '2026-08-04': {
    dateKey: '2026-08-04',
    seed: 'q82reb',
    setup: {
      format: '21-15-9',
      exerciseIds: [1, 6],
      durationMinutes: 12,
      intervalSeconds: 60,
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      seed: 'q82reb',
    },
    workout: {
      format: '21-15-9',
      rounds: [
        {
          reps: 21,
          prescriptions: [
            {
              name: 'SkiErg',
              amount: 800,
              unit: 'distance',
            },
            {
              name: 'Sandbag Lunges',
              amount: 75,
              unit: 'distance',
            },
          ],
        },
        {
          reps: 15,
          prescriptions: [
            {
              name: 'SkiErg',
              amount: 600,
              unit: 'distance',
            },
            {
              name: 'Sandbag Lunges',
              amount: 62.5,
              unit: 'distance',
            },
          ],
        },
        {
          reps: 9,
          prescriptions: [
            {
              name: 'SkiErg',
              amount: 400,
              unit: 'distance',
            },
            {
              name: 'Sandbag Lunges',
              amount: 37.5,
              unit: 'distance',
            },
          ],
        },
      ],
    },
    generatedAt: '2026-09-02T06:50:22.022Z',
    generatorVersion: '3',
  },
  '2026-08-05': {
    dateKey: '2026-08-05',
    seed: 'yt4xqx',
    setup: {
      format: 'intervals',
      exerciseIds: [8, 2],
      durationMinutes: 12,
      intervalSeconds: 60,
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      seed: 'yt4xqx',
    },
    workout: {
      format: 'intervals',
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      rotation: [
        {
          name: 'Sled Push',
          amount: 15,
          unit: 'distance',
        },
        {
          name: 'Farmers Carry',
          amount: 35,
          unit: 'distance',
        },
      ],
    },
    generatedAt: '2026-09-02T06:50:27.001Z',
    generatorVersion: '3',
  },
  '2026-08-06': {
    dateKey: '2026-08-06',
    seed: 'pvq0yk',
    setup: {
      format: 'emom',
      exerciseIds: [4, 7, 1],
      durationMinutes: 12,
      intervalSeconds: 60,
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      seed: 'pvq0yk',
    },
    workout: {
      format: 'emom',
      totalMinutes: 12,
      intervalSeconds: 60,
      rotation: [
        {
          name: 'Wall Balls',
          amount: 15,
          unit: 'rep',
        },
        {
          name: 'SkiErg',
          amount: 150,
          unit: 'distance',
        },
        {
          name: 'Burpee Broad Jumps',
          amount: 15,
          unit: 'distance',
        },
      ],
    },
    generatedAt: '2026-09-02T06:50:32.403Z',
    generatorVersion: '3',
  },
  '2026-08-07': {
    dateKey: '2026-08-07',
    seed: 'x4btua',
    setup: {
      format: 'amrap',
      exerciseIds: [3, 6],
      durationMinutes: 12,
      intervalSeconds: 60,
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      seed: 'x4btua',
    },
    workout: {
      format: 'amrap',
      durationMinutes: 12,
      prescriptions: [
        {
          name: 'Sled Pull',
          amount: 37.5,
          unit: 'distance',
        },
        {
          name: 'Sandbag Lunges',
          amount: 50,
          unit: 'distance',
        },
      ],
    },
    generatedAt: '2026-09-02T06:50:37.601Z',
    generatorVersion: '3',
  },
  '2026-08-08': {
    dateKey: '2026-08-08',
    seed: 'v26q9c',
    setup: {
      format: 'amrap',
      exerciseIds: [7, 3, 4, 5],
      durationMinutes: 12,
      intervalSeconds: 60,
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      seed: 'v26q9c',
    },
    workout: {
      format: 'amrap',
      durationMinutes: 12,
      prescriptions: [
        {
          name: 'Sled Pull',
          amount: 37.5,
          unit: 'distance',
        },
        {
          name: 'Wall Balls',
          amount: 30,
          unit: 'rep',
        },
        {
          name: 'Rowing',
          amount: 200,
          unit: 'distance',
        },
        {
          name: 'Burpee Broad Jumps',
          amount: 40,
          unit: 'distance',
        },
      ],
    },
    generatedAt: '2026-09-02T06:50:42.898Z',
    generatorVersion: '3',
  },
  '2026-08-09': {
    dateKey: '2026-08-09',
    seed: '5q7qtu',
    setup: {
      format: 'emom',
      exerciseIds: [6, 8, 7],
      durationMinutes: 12,
      intervalSeconds: 60,
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      seed: '5q7qtu',
    },
    workout: {
      format: 'emom',
      totalMinutes: 12,
      intervalSeconds: 60,
      rotation: [
        {
          name: 'Wall Balls',
          amount: 15,
          unit: 'rep',
        },
        {
          name: 'Sandbag Lunges',
          amount: 20,
          unit: 'distance',
        },
        {
          name: 'Farmers Carry',
          amount: 35,
          unit: 'distance',
        },
      ],
    },
    generatedAt: '2026-09-02T06:50:49.596Z',
    generatorVersion: '3',
  },
  '2026-08-10': {
    dateKey: '2026-08-10',
    seed: 'onhj6h',
    setup: {
      format: 'emom',
      exerciseIds: [8, 7],
      durationMinutes: 12,
      intervalSeconds: 60,
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      seed: 'onhj6h',
    },
    workout: {
      format: 'emom',
      totalMinutes: 12,
      intervalSeconds: 60,
      rotation: [
        {
          name: 'Wall Balls',
          amount: 15,
          unit: 'rep',
        },
        {
          name: 'Farmers Carry',
          amount: 35,
          unit: 'distance',
        },
      ],
    },
    generatedAt: '2026-09-02T06:50:54.792Z',
    generatorVersion: '3',
  },
  '2026-08-11': {
    dateKey: '2026-08-11',
    seed: '4zugl0',
    setup: {
      format: '21-15-9',
      exerciseIds: [6, 3],
      durationMinutes: 12,
      intervalSeconds: 60,
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      seed: '4zugl0',
    },
    workout: {
      format: '21-15-9',
      rounds: [
        {
          reps: 21,
          prescriptions: [
            {
              name: 'Sled Pull',
              amount: 75,
              unit: 'distance',
            },
            {
              name: 'Sandbag Lunges',
              amount: 75,
              unit: 'distance',
            },
          ],
        },
        {
          reps: 15,
          prescriptions: [
            {
              name: 'Sled Pull',
              amount: 62.5,
              unit: 'distance',
            },
            {
              name: 'Sandbag Lunges',
              amount: 62.5,
              unit: 'distance',
            },
          ],
        },
        {
          reps: 9,
          prescriptions: [
            {
              name: 'Sled Pull',
              amount: 37.5,
              unit: 'distance',
            },
            {
              name: 'Sandbag Lunges',
              amount: 37.5,
              unit: 'distance',
            },
          ],
        },
      ],
    },
    generatedAt: '2026-09-02T06:51:00.250Z',
    generatorVersion: '3',
  },
  '2026-08-12': {
    dateKey: '2026-08-12',
    seed: 'd0s3gf',
    setup: {
      format: 'emom',
      exerciseIds: [8, 2],
      durationMinutes: 12,
      intervalSeconds: 60,
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      seed: 'd0s3gf',
    },
    workout: {
      format: 'emom',
      totalMinutes: 12,
      intervalSeconds: 60,
      rotation: [
        {
          name: 'Sled Push',
          amount: 15,
          unit: 'distance',
        },
        {
          name: 'Farmers Carry',
          amount: 35,
          unit: 'distance',
        },
      ],
    },
    generatedAt: '2026-09-02T06:51:05.800Z',
    generatorVersion: '3',
  },
  '2026-08-13': {
    dateKey: '2026-08-13',
    seed: 'a8aaxk',
    setup: {
      format: 'intervals',
      exerciseIds: [4, 6, 2, 7],
      durationMinutes: 12,
      intervalSeconds: 60,
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      seed: 'a8aaxk',
    },
    workout: {
      format: 'intervals',
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      rotation: [
        {
          name: 'Sandbag Lunges',
          amount: 20,
          unit: 'distance',
        },
        {
          name: 'Wall Balls',
          amount: 15,
          unit: 'rep',
        },
        {
          name: 'Burpee Broad Jumps',
          amount: 15,
          unit: 'distance',
        },
        {
          name: 'Sled Push',
          amount: 15,
          unit: 'distance',
        },
      ],
    },
    generatedAt: '2026-09-02T06:51:11.686Z',
    generatorVersion: '3',
  },
  '2026-08-14': {
    dateKey: '2026-08-14',
    seed: 'p3ipa2',
    setup: {
      format: 'intervals',
      exerciseIds: [3, 7],
      durationMinutes: 12,
      intervalSeconds: 60,
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      seed: 'p3ipa2',
    },
    workout: {
      format: 'intervals',
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      rotation: [
        {
          name: 'Wall Balls',
          amount: 15,
          unit: 'rep',
        },
        {
          name: 'Sled Pull',
          amount: 15,
          unit: 'distance',
        },
      ],
    },
    generatedAt: '2026-09-02T06:51:17.233Z',
    generatorVersion: '3',
  },
  '2026-08-15': {
    dateKey: '2026-08-15',
    seed: '8rurbe',
    setup: {
      format: 'amrap',
      exerciseIds: [2, 8, 7],
      durationMinutes: 12,
      intervalSeconds: 60,
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      seed: '8rurbe',
    },
    workout: {
      format: 'amrap',
      durationMinutes: 12,
      prescriptions: [
        {
          name: 'Sled Push',
          amount: 50,
          unit: 'distance',
        },
        {
          name: 'Farmers Carry',
          amount: 50,
          unit: 'distance',
        },
        {
          name: 'Wall Balls',
          amount: 15,
          unit: 'rep',
        },
      ],
    },
    generatedAt: '2026-09-02T06:51:23.430Z',
    generatorVersion: '3',
  },
  '2026-08-16': {
    dateKey: '2026-08-16',
    seed: 'z5virs',
    setup: {
      format: 'intervals',
      exerciseIds: [5, 1, 7, 4],
      durationMinutes: 12,
      intervalSeconds: 60,
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      seed: 'z5virs',
    },
    workout: {
      format: 'intervals',
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      rotation: [
        {
          name: 'Burpee Broad Jumps',
          amount: 15,
          unit: 'distance',
        },
        {
          name: 'Wall Balls',
          amount: 15,
          unit: 'rep',
        },
        {
          name: 'SkiErg',
          amount: 150,
          unit: 'distance',
        },
        {
          name: 'Rowing',
          amount: 100,
          unit: 'distance',
        },
      ],
    },
    generatedAt: '2026-09-02T06:51:35.446Z',
    generatorVersion: '3',
  },
  '2026-08-17': {
    dateKey: '2026-08-17',
    seed: 'nytg23',
    setup: {
      format: 'amrap',
      exerciseIds: [3, 1, 7, 2],
      durationMinutes: 12,
      intervalSeconds: 60,
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      seed: 'nytg23',
    },
    workout: {
      format: 'amrap',
      durationMinutes: 12,
      prescriptions: [
        {
          name: 'Wall Balls',
          amount: 15,
          unit: 'rep',
        },
        {
          name: 'SkiErg',
          amount: 300,
          unit: 'distance',
        },
        {
          name: 'Sled Pull',
          amount: 50,
          unit: 'distance',
        },
        {
          name: 'Sled Push',
          amount: 37.5,
          unit: 'distance',
        },
      ],
    },
    generatedAt: '2026-09-02T06:51:41.336Z',
    generatorVersion: '3',
  },
  '2026-08-18': {
    dateKey: '2026-08-18',
    seed: 'd4hc5o',
    setup: {
      format: 'emom',
      exerciseIds: [6, 1],
      durationMinutes: 12,
      intervalSeconds: 60,
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      seed: 'd4hc5o',
    },
    workout: {
      format: 'emom',
      totalMinutes: 12,
      intervalSeconds: 60,
      rotation: [
        {
          name: 'Sandbag Lunges',
          amount: 20,
          unit: 'distance',
        },
        {
          name: 'SkiErg',
          amount: 150,
          unit: 'distance',
        },
      ],
    },
    generatedAt: '2026-09-02T06:51:47.339Z',
    generatorVersion: '3',
  },
  '2026-08-19': {
    dateKey: '2026-08-19',
    seed: 'yerrcs',
    setup: {
      format: 'emom',
      exerciseIds: [8, 7],
      durationMinutes: 12,
      intervalSeconds: 60,
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      seed: 'yerrcs',
    },
    workout: {
      format: 'emom',
      totalMinutes: 12,
      intervalSeconds: 60,
      rotation: [
        {
          name: 'Farmers Carry',
          amount: 35,
          unit: 'distance',
        },
        {
          name: 'Wall Balls',
          amount: 15,
          unit: 'rep',
        },
      ],
    },
    generatedAt: '2026-09-02T06:51:53.519Z',
    generatorVersion: '3',
  },
  '2026-08-20': {
    dateKey: '2026-08-20',
    seed: 'n7ufzi',
    setup: {
      format: 'emom',
      exerciseIds: [8, 3, 2],
      durationMinutes: 12,
      intervalSeconds: 60,
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      seed: 'n7ufzi',
    },
    workout: {
      format: 'emom',
      totalMinutes: 12,
      intervalSeconds: 60,
      rotation: [
        {
          name: 'Sled Pull',
          amount: 15,
          unit: 'distance',
        },
        {
          name: 'Farmers Carry',
          amount: 35,
          unit: 'distance',
        },
        {
          name: 'Sled Push',
          amount: 15,
          unit: 'distance',
        },
      ],
    },
    generatedAt: '2026-09-02T06:51:58.815Z',
    generatorVersion: '3',
  },
  '2026-08-21': {
    dateKey: '2026-08-21',
    seed: '9dxuqf',
    setup: {
      format: 'amrap',
      exerciseIds: [6, 4, 5],
      durationMinutes: 12,
      intervalSeconds: 60,
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      seed: '9dxuqf',
    },
    workout: {
      format: 'amrap',
      durationMinutes: 12,
      prescriptions: [
        {
          name: 'Sandbag Lunges',
          amount: 37.5,
          unit: 'distance',
        },
        {
          name: 'Burpee Broad Jumps',
          amount: 20,
          unit: 'distance',
        },
        {
          name: 'Rowing',
          amount: 300,
          unit: 'distance',
        },
      ],
    },
    generatedAt: '2026-09-02T06:52:04.964Z',
    generatorVersion: '3',
  },
  '2026-08-22': {
    dateKey: '2026-08-22',
    seed: 'vorwpc',
    setup: {
      format: 'amrap',
      exerciseIds: [6, 3, 2],
      durationMinutes: 12,
      intervalSeconds: 60,
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      seed: 'vorwpc',
    },
    workout: {
      format: 'amrap',
      durationMinutes: 12,
      prescriptions: [
        {
          name: 'Sled Push',
          amount: 50,
          unit: 'distance',
        },
        {
          name: 'Sled Pull',
          amount: 50,
          unit: 'distance',
        },
        {
          name: 'Sandbag Lunges',
          amount: 37.5,
          unit: 'distance',
        },
      ],
    },
    generatedAt: '2026-09-02T06:52:10.606Z',
    generatorVersion: '3',
  },
  '2026-08-23': {
    dateKey: '2026-08-23',
    seed: 'xb1t3i',
    setup: {
      format: 'intervals',
      exerciseIds: [4, 7],
      durationMinutes: 12,
      intervalSeconds: 60,
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      seed: 'xb1t3i',
    },
    workout: {
      format: 'intervals',
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      rotation: [
        {
          name: 'Wall Balls',
          amount: 15,
          unit: 'rep',
        },
        {
          name: 'Burpee Broad Jumps',
          amount: 15,
          unit: 'distance',
        },
      ],
    },
    generatedAt: '2026-09-02T06:52:16.800Z',
    generatorVersion: '3',
  },
  '2026-08-24': {
    dateKey: '2026-08-24',
    seed: '8dcrdn',
    setup: {
      format: 'emom',
      exerciseIds: [7, 4, 2],
      durationMinutes: 12,
      intervalSeconds: 60,
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      seed: '8dcrdn',
    },
    workout: {
      format: 'emom',
      totalMinutes: 12,
      intervalSeconds: 60,
      rotation: [
        {
          name: 'Wall Balls',
          amount: 15,
          unit: 'rep',
        },
        {
          name: 'Burpee Broad Jumps',
          amount: 15,
          unit: 'distance',
        },
        {
          name: 'Sled Push',
          amount: 15,
          unit: 'distance',
        },
      ],
    },
    generatedAt: '2026-09-02T06:52:23.132Z',
    generatorVersion: '3',
  },
  '2026-08-25': {
    dateKey: '2026-08-25',
    seed: 'dcz4pe',
    setup: {
      format: 'amrap',
      exerciseIds: [6, 1, 4, 5],
      durationMinutes: 12,
      intervalSeconds: 60,
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      seed: 'dcz4pe',
    },
    workout: {
      format: 'amrap',
      durationMinutes: 12,
      prescriptions: [
        {
          name: 'Rowing',
          amount: 200,
          unit: 'distance',
        },
        {
          name: 'Sandbag Lunges',
          amount: 25,
          unit: 'distance',
        },
        {
          name: 'SkiErg',
          amount: 200,
          unit: 'distance',
        },
        {
          name: 'Burpee Broad Jumps',
          amount: 30,
          unit: 'distance',
        },
      ],
    },
    generatedAt: '2026-09-02T06:52:28.659Z',
    generatorVersion: '3',
  },
  '2026-08-26': {
    dateKey: '2026-08-26',
    seed: '0cim0n',
    setup: {
      format: 'intervals',
      exerciseIds: [6, 4, 7],
      durationMinutes: 12,
      intervalSeconds: 60,
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      seed: '0cim0n',
    },
    workout: {
      format: 'intervals',
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      rotation: [
        {
          name: 'Burpee Broad Jumps',
          amount: 15,
          unit: 'distance',
        },
        {
          name: 'Wall Balls',
          amount: 15,
          unit: 'rep',
        },
        {
          name: 'Sandbag Lunges',
          amount: 20,
          unit: 'distance',
        },
      ],
    },
    generatedAt: '2026-09-02T06:52:34.954Z',
    generatorVersion: '3',
  },
  '2026-08-27': {
    dateKey: '2026-08-27',
    seed: 'hz0n6m',
    setup: {
      format: 'amrap',
      exerciseIds: [6, 4],
      durationMinutes: 12,
      intervalSeconds: 60,
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      seed: 'hz0n6m',
    },
    workout: {
      format: 'amrap',
      durationMinutes: 12,
      prescriptions: [
        {
          name: 'Burpee Broad Jumps',
          amount: 20,
          unit: 'distance',
        },
        {
          name: 'Sandbag Lunges',
          amount: 25,
          unit: 'distance',
        },
      ],
    },
    generatedAt: '2026-09-02T06:52:40.237Z',
    generatorVersion: '3',
  },
  '2026-08-28': {
    dateKey: '2026-08-28',
    seed: 'cp2rey',
    setup: {
      format: '21-15-9',
      exerciseIds: [6, 8],
      durationMinutes: 12,
      intervalSeconds: 60,
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      seed: 'cp2rey',
    },
    workout: {
      format: '21-15-9',
      rounds: [
        {
          reps: 21,
          prescriptions: [
            {
              name: 'Farmers Carry',
              amount: 100,
              unit: 'distance',
            },
            {
              name: 'Sandbag Lunges',
              amount: 50,
              unit: 'distance',
            },
          ],
        },
        {
          reps: 15,
          prescriptions: [
            {
              name: 'Farmers Carry',
              amount: 75,
              unit: 'distance',
            },
            {
              name: 'Sandbag Lunges',
              amount: 37.5,
              unit: 'distance',
            },
          ],
        },
        {
          reps: 9,
          prescriptions: [
            {
              name: 'Farmers Carry',
              amount: 50,
              unit: 'distance',
            },
            {
              name: 'Sandbag Lunges',
              amount: 25,
              unit: 'distance',
            },
          ],
        },
      ],
    },
    generatedAt: '2026-09-02T06:52:50.935Z',
    generatorVersion: '3',
  },
  '2026-08-29': {
    dateKey: '2026-08-29',
    seed: 'm08mxx',
    setup: {
      format: 'amrap',
      exerciseIds: [4, 1, 3],
      durationMinutes: 12,
      intervalSeconds: 60,
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      seed: 'm08mxx',
    },
    workout: {
      format: 'amrap',
      durationMinutes: 12,
      prescriptions: [
        {
          name: 'SkiErg',
          amount: 200,
          unit: 'distance',
        },
        {
          name: 'Burpee Broad Jumps',
          amount: 40,
          unit: 'distance',
        },
        {
          name: 'Sled Pull',
          amount: 25,
          unit: 'distance',
        },
      ],
    },
    generatedAt: '2026-09-02T06:52:57.401Z',
    generatorVersion: '3',
  },
  '2026-08-30': {
    dateKey: '2026-08-30',
    seed: 'f8wrfw',
    setup: {
      format: 'intervals',
      exerciseIds: [8, 6],
      durationMinutes: 12,
      intervalSeconds: 60,
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      seed: 'f8wrfw',
    },
    workout: {
      format: 'intervals',
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      rotation: [
        {
          name: 'Sandbag Lunges',
          amount: 20,
          unit: 'distance',
        },
        {
          name: 'Farmers Carry',
          amount: 35,
          unit: 'distance',
        },
      ],
    },
    generatedAt: '2026-09-02T06:53:02.787Z',
    generatorVersion: '3',
  },
  '2026-08-31': {
    dateKey: '2026-08-31',
    seed: 'zphaon',
    setup: {
      format: 'emom',
      exerciseIds: [2, 6, 4],
      durationMinutes: 12,
      intervalSeconds: 60,
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      seed: 'zphaon',
    },
    workout: {
      format: 'emom',
      totalMinutes: 12,
      intervalSeconds: 60,
      rotation: [
        {
          name: 'Burpee Broad Jumps',
          amount: 15,
          unit: 'distance',
        },
        {
          name: 'Sled Push',
          amount: 15,
          unit: 'distance',
        },
        {
          name: 'Sandbag Lunges',
          amount: 20,
          unit: 'distance',
        },
      ],
    },
    generatedAt: '2026-09-02T06:53:08.889Z',
    generatorVersion: '3',
  },
  '2026-09-01': {
    dateKey: '2026-09-01',
    seed: 'csv2d2',
    setup: {
      format: '21-15-9',
      exerciseIds: [6, 2, 4],
      durationMinutes: 12,
      intervalSeconds: 60,
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      seed: 'csv2d2',
    },
    workout: {
      format: '21-15-9',
      rounds: [
        {
          reps: 21,
          prescriptions: [
            {
              name: 'Burpee Broad Jumps',
              amount: 40,
              unit: 'distance',
            },
            {
              name: 'Sled Push',
              amount: 75,
              unit: 'distance',
            },
            {
              name: 'Sandbag Lunges',
              amount: 50,
              unit: 'distance',
            },
          ],
        },
        {
          reps: 15,
          prescriptions: [
            {
              name: 'Burpee Broad Jumps',
              amount: 30,
              unit: 'distance',
            },
            {
              name: 'Sled Push',
              amount: 62.5,
              unit: 'distance',
            },
            {
              name: 'Sandbag Lunges',
              amount: 37.5,
              unit: 'distance',
            },
          ],
        },
        {
          reps: 9,
          prescriptions: [
            {
              name: 'Burpee Broad Jumps',
              amount: 20,
              unit: 'distance',
            },
            {
              name: 'Sled Push',
              amount: 37.5,
              unit: 'distance',
            },
            {
              name: 'Sandbag Lunges',
              amount: 25,
              unit: 'distance',
            },
          ],
        },
      ],
    },
    generatedAt: '2026-09-01T21:29:54.652Z',
    generatorVersion: '2',
  },
  '2026-09-02': {
    dateKey: '2026-09-02',
    seed: 'm2mq6x',
    setup: {
      format: 'emom',
      exerciseIds: [7, 8],
      durationMinutes: 12,
      intervalSeconds: 60,
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      seed: 'm2mq6x',
    },
    workout: {
      format: 'emom',
      totalMinutes: 12,
      intervalSeconds: 60,
      rotation: [
        {
          name: 'Wall Balls',
          amount: 15,
          unit: 'rep',
        },
        {
          name: 'Farmers Carry',
          amount: 35,
          unit: 'distance',
        },
      ],
    },
    generatedAt: '2026-09-02T07:42:43.285Z',
    generatorVersion: '3',
  },
  '2026-09-04': {
    dateKey: '2026-09-04',
    seed: 'tuh57p',
    setup: {
      format: 'amrap',
      exerciseIds: [2, 3, 1, 4],
      durationMinutes: 12,
      intervalSeconds: 60,
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      seed: 'tuh57p',
    },
    workout: {
      format: 'amrap',
      durationMinutes: 12,
      prescriptions: [
        {
          name: 'Sled Push',
          amount: 37.5,
          unit: 'distance',
        },
        {
          name: 'Sled Pull',
          amount: 50,
          unit: 'distance',
        },
        {
          name: 'Burpee Broad Jumps',
          amount: 30,
          unit: 'distance',
        },
        {
          name: 'SkiErg',
          amount: 300,
          unit: 'distance',
        },
      ],
    },
    generatedAt: '2026-09-04T03:52:43.988Z',
    generatorVersion: '3',
  },
  '2026-09-05': {
    dateKey: '2026-09-05',
    seed: 'tj7raj',
    setup: {
      format: 'amrap',
      exerciseIds: [3, 7],
      durationMinutes: 12,
      intervalSeconds: 60,
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      seed: 'tj7raj',
    },
    workout: {
      format: 'amrap',
      durationMinutes: 12,
      prescriptions: [
        {
          name: 'Wall Balls',
          amount: 30,
          unit: 'rep',
        },
        {
          name: 'Sled Pull',
          amount: 37.5,
          unit: 'distance',
        },
      ],
    },
    generatedAt: '2026-09-05T03:47:11.659Z',
    generatorVersion: '3',
  },
  '2026-09-06': {
    dateKey: '2026-09-06',
    seed: 'o1ac5f',
    setup: {
      format: '21-15-9',
      exerciseIds: [2, 1],
      durationMinutes: 12,
      intervalSeconds: 60,
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
      seed: 'o1ac5f',
    },
    workout: {
      format: '21-15-9',
      rounds: [
        {
          reps: 21,
          prescriptions: [
            {
              name: 'Sled Push',
              amount: 50,
              unit: 'distance',
            },
            {
              name: 'SkiErg',
              amount: 400,
              unit: 'distance',
            },
          ],
        },
        {
          reps: 15,
          prescriptions: [
            {
              name: 'Sled Push',
              amount: 37.5,
              unit: 'distance',
            },
            {
              name: 'SkiErg',
              amount: 300,
              unit: 'distance',
            },
          ],
        },
        {
          reps: 9,
          prescriptions: [
            {
              name: 'Sled Push',
              amount: 25,
              unit: 'distance',
            },
            {
              name: 'SkiErg',
              amount: 200,
              unit: 'distance',
            },
          ],
        },
      ],
    },
    generatedAt: '2026-09-06T03:51:07.838Z',
    generatorVersion: '3',
  },
}
