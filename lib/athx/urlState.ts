import { readBoundedHalf, readBoundedInt } from '@/lib/searchParamReader'

const half = (n: number) => String(Math.round(n * 2) / 2)
import type { AthleteInputs, Division, Gender, MetconInputMode } from './types'
import { DEFAULT_METCON_RATES } from './format-2026'

const URL_VERSION = '1'
const SENTINEL = 'athx'

const DIVISIONS: Division[] = ['individual', 'pro']
const GENDERS: Gender[] = ['M', 'F']
const METCON_MODES: MetconInputMode[] = ['rates', 'splits']

export const DEFAULT_INPUTS: AthleteInputs = {
  division: 'individual',
  gender: 'M',
  lifts: {
    press1RM: 0,
    squat: { value: 0, asRepMax: 1 },
    deadlift: { value: 0, asRepMax: 1 },
  },
  endurance: { runPaceSecPerKm: 300, rowPaceSecPer500: 120 },
  metcon: {
    mode: 'rates',
    rates: { ...DEFAULT_METCON_RATES },
    splits: {
      ski1Sec: 170,
      gtohSec: 150,
      sandbagSec: 60,
      boxSec: 90,
      lungeSec: 90,
      burpeeSec: 90,
      ski2Sec: 170,
    },
  },
}

export function encodeAthxState(inputs: AthleteInputs): string {
  const p = new URLSearchParams()
  p.set(SENTINEL, '1')
  p.set('v', URL_VERSION)
  p.set('d', String(DIVISIONS.indexOf(inputs.division)))
  p.set('g', String(GENDERS.indexOf(inputs.gender)))
  p.set('p1', half(inputs.lifts.press1RM))
  p.set('sq', half(inputs.lifts.squat.value))
  p.set('sqr', String(inputs.lifts.squat.asRepMax))
  p.set('dl', half(inputs.lifts.deadlift.value))
  p.set('dlr', String(inputs.lifts.deadlift.asRepMax))
  p.set('rp', String(Math.round(inputs.endurance.runPaceSecPerKm)))
  p.set('rw', String(Math.round(inputs.endurance.rowPaceSecPer500)))
  p.set('mm', String(METCON_MODES.indexOf(inputs.metcon.mode)))
  p.set('sr', String(Math.round(inputs.metcon.rates.skiCalPerMin)))
  p.set('gr', String(Math.round(inputs.metcon.rates.gtohRepsPerMin)))
  p.set('ss', String(Math.round(inputs.metcon.rates.sandbagSec)))
  p.set('br', String(Math.round(inputs.metcon.rates.boxRepsPerMin)))
  p.set('ls', String(Math.round(inputs.metcon.rates.lungeSec)))
  p.set('bs', String(Math.round(inputs.metcon.rates.burpeeSec)))
  p.set('s1', String(Math.round(inputs.metcon.splits.ski1Sec)))
  p.set('s2', String(Math.round(inputs.metcon.splits.ski2Sec)))
  p.set('s3', String(Math.round(inputs.metcon.splits.gtohSec)))
  p.set('s4', String(Math.round(inputs.metcon.splits.sandbagSec)))
  p.set('s5', String(Math.round(inputs.metcon.splits.boxSec)))
  p.set('s6', String(Math.round(inputs.metcon.splits.lungeSec)))
  p.set('s7', String(Math.round(inputs.metcon.splits.burpeeSec)))
  return p.toString()
}

function readDivision(p: URLSearchParams): Division {
  const idx = readBoundedInt(p, 'd', 0, DIVISIONS.length - 1)
  return idx != null ? DIVISIONS[idx] : DEFAULT_INPUTS.division
}

function readGender(p: URLSearchParams): Gender {
  const idx = readBoundedInt(p, 'g', 0, GENDERS.length - 1)
  return idx != null ? GENDERS[idx] : DEFAULT_INPUTS.gender
}

function readMetconMode(p: URLSearchParams): MetconInputMode {
  const idx = readBoundedInt(p, 'mm', 0, METCON_MODES.length - 1)
  return idx != null ? METCON_MODES[idx] : DEFAULT_INPUTS.metcon.mode
}

function readSquatAsRepMax(p: URLSearchParams): 1 | 3 {
  const v = readBoundedInt(p, 'sqr', 1, 3)
  return v === 3 ? 3 : 1
}

function readDeadliftAsRepMax(p: URLSearchParams): 1 | 5 {
  const v = readBoundedInt(p, 'dlr', 1, 5)
  return v === 5 ? 5 : 1
}

export function decodeAthxState(params: URLSearchParams): AthleteInputs {
  const d = DEFAULT_INPUTS
  return {
    division: readDivision(params),
    gender: readGender(params),
    lifts: {
      press1RM: readBoundedHalf(params, 'p1', 0, 500) ?? d.lifts.press1RM,
      squat: {
        value: readBoundedHalf(params, 'sq', 0, 600) ?? d.lifts.squat.value,
        asRepMax: readSquatAsRepMax(params),
      },
      deadlift: {
        value: readBoundedHalf(params, 'dl', 0, 700) ?? d.lifts.deadlift.value,
        asRepMax: readDeadliftAsRepMax(params),
      },
    },
    endurance: {
      runPaceSecPerKm: readBoundedInt(params, 'rp', 120, 1800) ?? d.endurance.runPaceSecPerKm,
      rowPaceSecPer500: readBoundedInt(params, 'rw', 60, 600) ?? d.endurance.rowPaceSecPer500,
    },
    metcon: {
      mode: readMetconMode(params),
      rates: {
        skiCalPerMin: readBoundedInt(params, 'sr', 1, 60) ?? d.metcon.rates.skiCalPerMin,
        gtohRepsPerMin: readBoundedInt(params, 'gr', 1, 60) ?? d.metcon.rates.gtohRepsPerMin,
        sandbagSec: readBoundedInt(params, 'ss', 10, 600) ?? d.metcon.rates.sandbagSec,
        boxRepsPerMin: readBoundedInt(params, 'br', 1, 60) ?? d.metcon.rates.boxRepsPerMin,
        lungeSec: readBoundedInt(params, 'ls', 10, 600) ?? d.metcon.rates.lungeSec,
        burpeeSec: readBoundedInt(params, 'bs', 10, 600) ?? d.metcon.rates.burpeeSec,
      },
      splits: {
        ski1Sec: readBoundedInt(params, 's1', 10, 900) ?? d.metcon.splits.ski1Sec,
        ski2Sec: readBoundedInt(params, 's2', 10, 900) ?? d.metcon.splits.ski2Sec,
        gtohSec: readBoundedInt(params, 's3', 10, 900) ?? d.metcon.splits.gtohSec,
        sandbagSec: readBoundedInt(params, 's4', 10, 900) ?? d.metcon.splits.sandbagSec,
        boxSec: readBoundedInt(params, 's5', 10, 900) ?? d.metcon.splits.boxSec,
        lungeSec: readBoundedInt(params, 's6', 10, 900) ?? d.metcon.splits.lungeSec,
        burpeeSec: readBoundedInt(params, 's7', 10, 900) ?? d.metcon.splits.burpeeSec,
      },
    },
  }
}

export function hasAthxStateParams(params: URLSearchParams): boolean {
  return params.get(SENTINEL) === '1'
}
