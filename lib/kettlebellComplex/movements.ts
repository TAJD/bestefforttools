import type {
  BellPosition,
  ComplexMovement,
  DrivePattern,
  MovementAction,
  MovementGroup,
  MovementTag,
} from '@/types/kettlebellComplex'

/**
 * Bump whenever anything changes what a seed produces or what a complex is
 * called: the movement list (add, remove, reorder, regroup), the grammar
 * rules, the legal-space walk, the solver's search order or the name pools.
 * Share links carry this so a stale one can be flagged instead of silently
 * showing a different complex. naming.test.ts pins fixed seeds to names, so a
 * behavioural change that forgets the bump fails there.
 */
export const VOCAB_VERSION = 10

/**
 * The movement vocabulary from the grammar spec, as graph edges.
 *
 * Transitions change position; loops preserve it. Down-transitions
 * (overhead->rack, rack->hang) are auto-inserted by the solver rather than
 * listed here, so only upward travel needs a named movement.
 *
 * Clean and snatch variants are named by where the bell starts: dead (from
 * the floor), swing (from a backswing) and hang (from a dead hang, no swing).
 */
const BSTANCE_CUE =
  'Back foot on its toes, in line with the front heel. About 70% of the load stays on the front leg.'

function move(
  id: string,
  name: string,
  group: MovementGroup,
  from: BellPosition,
  to: BellPosition,
  drive: DrivePattern,
  action: MovementAction,
  gripCost: ComplexMovement['gripCost'],
  technicalDemand: ComplexMovement['technicalDemand'],
  relativeCostPerUnit: number,
  extras: Partial<ComplexMovement> = {}
): ComplexMovement {
  return {
    id,
    name,
    group,
    from,
    to,
    drive,
    action,
    gripCost,
    technicalDemand,
    relativeCostPerUnit,
    doublesCompatible: true,
    ...extras,
  }
}

const FIGUREHEAD = { figurehead: true } as const
const SINGLE_ONLY = { doublesCompatible: false } as const

export const COMPLEX_MOVEMENTS: readonly ComplexMovement[] = [
  move(
    'deadlift',
    'Deadlift',
    'Deadlift',
    'ground',
    'hang',
    'grind',
    'transition',
    2,
    0,
    1,
    FIGUREHEAD
  ),
  move(
    'b-stance-deadlift',
    'B-stance deadlift',
    'Deadlift',
    'ground',
    'hang',
    'grind',
    'transition',
    2,
    1,
    1.1,
    {
      cue: BSTANCE_CUE,
    }
  ),
  move('hip-thrust', 'Hip thrust', 'Hip thrust', 'ground', 'ground', 'grind', 'hinge', 1, 1, 1.2, {
    ...FIGUREHEAD,
    ...SINGLE_ONLY,
    cue: 'Upper back on a bench, bell held across the hips with both hands. Drive the hips to full lockout, then set the bell down.',
  }),

  move(
    'dead-clean',
    'Dead clean',
    'Clean',
    'ground',
    'rack',
    'ballistic',
    'transition',
    2,
    2,
    1.4,
    FIGUREHEAD
  ),
  move(
    'dead-snatch',
    'Dead snatch',
    'Snatch',
    'ground',
    'overhead',
    'ballistic',
    'transition',
    2,
    3,
    1.8,
    FIGUREHEAD
  ),
  move(
    'swing-clean',
    'Swing clean',
    'Clean',
    'hang',
    'rack',
    'ballistic',
    'transition',
    2,
    2,
    1.3,
    FIGUREHEAD
  ),
  move(
    'swing-snatch',
    'Swing snatch',
    'Snatch',
    'hang',
    'overhead',
    'ballistic',
    'transition',
    3,
    3,
    1.7,
    FIGUREHEAD
  ),
  move('hang-clean', 'Hang clean', 'Clean', 'hang', 'rack', 'ballistic', 'transition', 2, 2, 1.4),
  move(
    'hang-snatch',
    'Hang snatch',
    'Snatch',
    'hang',
    'overhead',
    'ballistic',
    'transition',
    3,
    3,
    1.8
  ),

  move(
    'strict-press',
    'Strict press',
    'Press',
    'rack',
    'overhead',
    'press',
    'transition',
    1,
    1,
    1.5,
    FIGUREHEAD
  ),
  move('push-press', 'Push press', 'Press', 'rack', 'overhead', 'press', 'transition', 1, 2, 1.3),
  move('jerk', 'Jerk', 'Press', 'rack', 'overhead', 'press', 'transition', 1, 3, 1.2),
  move(
    'thruster',
    'Thruster',
    'Thruster',
    'rack',
    'overhead',
    'squat',
    'transition',
    1,
    2,
    1.7,
    FIGUREHEAD
  ),

  move('swing', 'Swing', 'Swing', 'hang', 'hang', 'ballistic', 'hinge', 2, 1, 0.9, FIGUREHEAD),
  move(
    'high-pull',
    'High pull',
    'High pull',
    'hang',
    'hang',
    'ballistic',
    'hinge',
    3,
    2,
    1.1,
    FIGUREHEAD
  ),
  move('sldl', 'Stiff-leg deadlift', 'Deadlift', 'hang', 'hang', 'grind', 'hinge', 2, 1, 1.1),
  move('bent-row', 'Bent row', 'Row', 'hang', 'hang', 'grind', 'pull', 3, 1, 1.2, FIGUREHEAD),
  move(
    'b-stance-rdl',
    'B-stance Romanian deadlift',
    'Deadlift',
    'hang',
    'hang',
    'grind',
    'hinge',
    2,
    1,
    1.1,
    {
      cue: BSTANCE_CUE,
    }
  ),
  move('suitcase-lunge', 'Suitcase lunge', 'Lunge', 'hang', 'hang', 'squat', 'lunge', 3, 1, 1.3, {
    doublesName: 'Double suitcase lunge',
  }),

  move(
    'front-squat',
    'Front squat',
    'Squat',
    'rack',
    'rack',
    'squat',
    'squat',
    1,
    1,
    1.5,
    FIGUREHEAD
  ),
  move('rack-lunge', 'Rack lunge', 'Lunge', 'rack', 'rack', 'squat', 'lunge', 1, 1, 1.4),
  move(
    'goblet-squat',
    'Goblet squat',
    'Squat',
    'rack',
    'rack',
    'squat',
    'squat',
    1,
    1,
    1.4,
    SINGLE_ONLY
  ),
  move(
    'goblet-squat-curl',
    'Goblet squat curl',
    'Squat',
    'rack',
    'rack',
    'squat',
    'squat',
    1,
    1,
    1.5,
    {
      ...SINGLE_ONLY,
      cue: "At the bottom of the squat, curl the bell down to arm's length and back to the chest, then stand.",
    }
  ),
  move(
    'goblet-squat-heartbeat',
    'Goblet squat heartbeat',
    'Squat',
    'rack',
    'rack',
    'squat',
    'squat',
    1,
    1,
    1.5,
    {
      ...SINGLE_ONLY,
      cue: 'Hold the bottom of the squat and press the bell out to straight arms and back to the chest, then stand.',
    }
  ),
  move(
    'somersault-squat',
    'Somersault squat',
    'Squat',
    'rack',
    'rack',
    'squat',
    'squat',
    1,
    3,
    1.6,
    {
      ...SINGLE_ONLY,
      cue: "Let the bell hang at arm's length between the thighs. Sink into a deep squat with the chest folded forward over the knees, then rise by lifting the hips, stopping short of standing tall. Stay on your feet throughout. Use a light bell and skip it with knee pain.",
    }
  ),
  move('b-stance-squat', 'B-stance squat', 'Squat', 'rack', 'rack', 'squat', 'squat', 1, 1, 1.4, {
    cue: BSTANCE_CUE,
  }),
  move(
    'bulgarian-split-squat',
    'Bulgarian split squat',
    'Lunge',
    'rack',
    'rack',
    'squat',
    'lunge',
    1,
    2,
    1.5
  ),
  move(
    'reverse-lunge',
    'Reverse lunge',
    'Lunge',
    'rack',
    'rack',
    'squat',
    'lunge',
    1,
    1,
    1.4,
    FIGUREHEAD
  ),
  move('curtsy-lunge', 'Curtsy lunge', 'Lunge', 'rack', 'rack', 'squat', 'lunge', 1, 2, 1.4),
  move(
    'lateral-lunge',
    'Lateral lunge',
    'Lunge',
    'rack',
    'rack',
    'squat',
    'lunge',
    1,
    1,
    1.3,
    SINGLE_ONLY
  ),
  move('zercher-squat', 'Zercher squat', 'Squat', 'rack', 'rack', 'squat', 'squat', 1, 2, 1.5),
  move('box-squat', 'Box squat', 'Squat', 'rack', 'rack', 'squat', 'squat', 1, 1, 1.4, SINGLE_ONLY),
  move(
    'palm-assisted-squat',
    'Palm-assisted squat',
    'Squat',
    'rack',
    'rack',
    'squat',
    'squat',
    1,
    1,
    1.3,
    {
      ...SINGLE_ONLY,
      cue: 'Goblet hold, one palm pressing the inside of the knee to open the hips at the bottom.',
    }
  ),
  move('split-squat', 'Split squat', 'Lunge', 'rack', 'rack', 'squat', 'lunge', 1, 1, 1.4),
  move('cossack-squat', 'Cossack squat', 'Lunge', 'rack', 'rack', 'squat', 'lunge', 1, 2, 1.4, {
    ...SINGLE_ONLY,
    cue: 'Sit into one hip with the other leg straight and the heel down, then switch sides.',
  }),
  move(
    'goblet-single-leg-box-squat',
    'Goblet single-leg box squat',
    'Squat',
    'rack',
    'rack',
    'squat',
    'squat',
    1,
    3,
    1.5,
    SINGLE_ONLY
  ),
  move(
    'good-morning',
    'Good morning',
    'Good morning',
    'rack',
    'rack',
    'grind',
    'hinge',
    1,
    1,
    1.1,
    FIGUREHEAD
  ),
  move(
    'single-leg-abductor-box-squat',
    'Single-leg abductor box squat',
    'Squat',
    'rack',
    'rack',
    'squat',
    'squat',
    1,
    3,
    1.5,
    {
      ...SINGLE_ONLY,
      cue: 'Sit back to the box on one leg, knee tracking over the middle toes, outer hip working to stop the knee caving in.',
    }
  ),
  move('halo', 'Halo', 'Halo', 'rack', 'rack', 'grind', 'rotation', 1, 1, 0.8, {
    ...FIGUREHEAD,
    ...SINGLE_ONLY,
  }),

  move(
    'overhead-squat',
    'Overhead squat',
    'Overhead squat',
    'overhead',
    'overhead',
    'squat',
    'squat',
    2,
    3,
    1.9,
    FIGUREHEAD
  ),
  move(
    'overhead-lunge',
    'Overhead lunge',
    'Overhead lunge',
    'overhead',
    'overhead',
    'squat',
    'lunge',
    2,
    3,
    1.8,
    FIGUREHEAD
  ),
  move('windmill', 'Windmill', 'Windmill', 'overhead', 'overhead', 'grind', 'core', 2, 3, 1.6, {
    ...FIGUREHEAD,
    ...SINGLE_ONLY,
  }),
  move(
    'get-up-sit-up',
    'Get-up sit-up',
    'Get-up',
    'overhead',
    'overhead',
    'grind',
    'core',
    2,
    3,
    1.5,
    SINGLE_ONLY
  ),
  move('half-get-up', 'Half get-up', 'Get-up', 'overhead', 'overhead', 'grind', 'core', 2, 2, 1.2, {
    ...FIGUREHEAD,
    ...SINGLE_ONLY,
  }),
  move(
    'low-windmill',
    'Low windmill',
    'Windmill',
    'overhead',
    'overhead',
    'grind',
    'core',
    2,
    2,
    1.4,
    SINGLE_ONLY
  ),
  move(
    'kneeling-windmill',
    'Kneeling windmill',
    'Windmill',
    'overhead',
    'overhead',
    'grind',
    'core',
    2,
    2,
    1.3,
    SINGLE_ONLY
  ),
  move(
    'windmill-90-90',
    '90/90 windmill',
    'Windmill',
    'overhead',
    'overhead',
    'grind',
    'core',
    2,
    3,
    1.5,
    SINGLE_ONLY
  ),
  move(
    'anyhow-windmill',
    'Anyhow windmill',
    'Windmill',
    'overhead',
    'overhead',
    'grind',
    'core',
    2,
    2,
    1.4,
    SINGLE_ONLY
  ),
  move(
    'double-windmill',
    'Double windmill',
    'Windmill',
    'overhead',
    'overhead',
    'grind',
    'core',
    2,
    3,
    1.8,
    {
      ...FIGUREHEAD,
      doublesOnly: true,
    }
  ),
  move(
    'get-up-lunge',
    'Get-up lunge',
    'Get-up',
    'overhead',
    'overhead',
    'grind',
    'core',
    2,
    3,
    1.5,
    SINGLE_ONLY
  ),
  move(
    'get-up-squat',
    'Get-up squat',
    'Get-up',
    'overhead',
    'overhead',
    'grind',
    'core',
    2,
    3,
    1.5,
    SINGLE_ONLY
  ),
]

export const MOVEMENT_GROUPS: readonly MovementGroup[] = [
  ...new Set(COMPLEX_MOVEMENTS.map((movement) => movement.group)),
]

export function displayName(
  movement: ComplexMovement,
  bells: 'single' | 'double',
  variations = true
): string {
  if (!variations) return movement.group
  return bells === 'double' && movement.doublesName ? movement.doublesName : movement.name
}

export function tagsFor(movement: ComplexMovement): MovementTag[] {
  const tags: MovementTag[] = []
  if (movement.from === 'overhead' || movement.to === 'overhead') tags.push('overhead')
  if (movement.drive === 'ballistic') {
    tags.push('ballistic')
    if (movement.action !== 'transition') tags.push('ballistic-loop')
  }
  if (movement.gripCost === 3) tags.push('high-grip')
  if (movement.action === 'lunge') tags.push('lunge')
  if (movement.action === 'core') tags.push('core')
  return tags
}
