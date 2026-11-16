import type { HyroxWodFormat } from '@/types/hyrox'

export const STATION_SCALING_NOTES: Record<string, string> = {
  SkiErg:
    'No SkiErg? Sub an air bike, or the same time on a rower or another erg, to match the effort.',
  'Sled Push':
    'No sled? Load a loaded carry (heavy front-rack or zercher) for the same distance instead.',
  'Sled Pull':
    'No sled? Use a rope/band pull-through or a weighted backward drag for the same distance.',
  'Burpee Broad Jumps':
    'Step back and up instead of jumping, and shorten the broad jump or walk the distance between burpees — keep the rep count.',
  Rowing: 'No rower? Sub an air bike for calories, or run at an easy pace for about the same time.',
  'Sandbag Lunges':
    'No sandbag? A loaded backpack or a pair of dumbbells held at the shoulders works.',
  'Wall Balls': 'Lighter ball or a lower target height is fine — keep the rep count as prescribed.',
  'Farmers Carry':
    'Drop the load before you drop the distance — grip failure is the usual limiter.',
}

export const FORMAT_CUES: Record<HyroxWodFormat, string> = {
  amrap:
    'Aim for a pace you could hold for twice the clock — HYROX rewards even effort over heroics in round one.',
  emom: 'The clock is the rest. Finish each station with time to breathe before the next minute starts; if you are racing the buzzer, drop the target amount.',
  '21-15-9':
    'Go out controlled on 21 — most of this workout is won or lost holding your round-two pace, not your round-one speed.',
  intervals:
    'Match the work window, not your max. Consistent output across every interval beats a fast first round and a slow last one.',
}

export const FORMAT_LABELS: Record<HyroxWodFormat, string> = {
  amrap: 'AMRAP',
  emom: 'EMOM',
  '21-15-9': '21-15-9',
  intervals: 'Intervals',
}

export const TRANSITION_SECONDS_PER_STATION_CHANGE = 15
