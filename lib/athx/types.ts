export type Division = 'individual' | 'pro'
export type Gender = 'M' | 'F'
export type Modality = 'run' | 'row'
export type MetconInputMode = 'rates' | 'splits'

export interface StrengthLifts {
  press1RM: number
  squat: { value: number; asRepMax: 1 | 3 }
  deadlift: { value: number; asRepMax: 1 | 5 }
}

export interface EnduranceInputs {
  runPaceSecPerKm: number
  rowPaceSecPer500: number
}

export interface MetconRates {
  skiCalPerMin: number
  gtohRepsPerMin: number
  sandbagSec: number
  boxRepsPerMin: number
  lungeSec: number
  burpeeSec: number
}

export interface MetconSplits {
  ski1Sec: number
  gtohSec: number
  sandbagSec: number
  boxSec: number
  lungeSec: number
  burpeeSec: number
  ski2Sec: number
}

export interface AthleteInputs {
  division: Division
  gender: Gender
  lifts: StrengthLifts
  endurance: EnduranceInputs
  metcon: { mode: MetconInputMode; rates: MetconRates; splits: MetconSplits }
}
