import type {
  BellPosition,
  ComplexMovement,
  DrivePattern,
  MovementAction,
  MovementTag,
} from '@/types/kettlebellComplex'

/**
 * Bump whenever COMPLEX_MOVEMENTS changes in any way (add, remove, reorder).
 * The solver draws from a shuffled copy of this list, so any change alters
 * what an existing seed produces; share links carry this so a stale one can
 * be flagged instead of silently showing a different complex.
 */
export const VOCAB_VERSION = 7

/**
 * The movement vocabulary from the grammar spec, as graph edges.
 *
 * Transitions change position; loops preserve it. Down-transitions
 * (overhead->rack, rack->hang) are auto-inserted by the solver rather than
 * listed here, so only upward travel needs a named movement.
 */
const BSTANCE_CUE =
  'Back foot on its toes, in line with the front heel. About 70% of the load stays on the front leg.'

function move(
  id: string,
  name: string,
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

export const COMPLEX_MOVEMENTS: readonly ComplexMovement[] = [
  move('deadlift', 'Deadlift', 'ground', 'hang', 'grind', 'transition', 2, 0, 1),
  move(
    'b-stance-deadlift',
    'B-stance deadlift',
    'ground',
    'hang',
    'grind',
    'transition',
    2,
    1,
    1.1,
    { cue: BSTANCE_CUE }
  ),

  move('vertical-clean', 'Vertical clean', 'ground', 'rack', 'ballistic', 'transition', 2, 2, 1.4, {
    family: 'clean',
  }),

  move(
    'vertical-snatch',
    'Vertical snatch',
    'ground',
    'overhead',
    'ballistic',
    'transition',
    2,
    3,
    1.8,
    { family: 'snatch' }
  ),

  move('swing-clean', 'Swing clean', 'hang', 'rack', 'ballistic', 'transition', 2, 2, 1.3, {
    family: 'clean',
  }),

  move('swing-snatch', 'Swing snatch', 'hang', 'overhead', 'ballistic', 'transition', 3, 3, 1.7, {
    family: 'snatch',
  }),

  move('hang-clean', 'Hang clean', 'hang', 'rack', 'ballistic', 'transition', 2, 2, 1.4, {
    family: 'clean',
  }),

  move('hang-snatch', 'Hang snatch', 'hang', 'overhead', 'ballistic', 'transition', 3, 3, 1.8, {
    family: 'snatch',
  }),

  move('strict-press', 'Strict press', 'rack', 'overhead', 'press', 'transition', 1, 1, 1.5),
  move('push-press', 'Push press', 'rack', 'overhead', 'press', 'transition', 1, 2, 1.3),
  move('jerk', 'Jerk', 'rack', 'overhead', 'press', 'transition', 1, 3, 1.2),
  move('thruster', 'Thruster', 'rack', 'overhead', 'squat', 'transition', 1, 2, 1.7),

  move('swing', 'Swing', 'hang', 'hang', 'ballistic', 'hinge', 2, 1, 0.9),
  move('high-pull', 'High pull', 'hang', 'hang', 'ballistic', 'hinge', 3, 2, 1.1),
  move('sldl', 'Stiff-leg deadlift', 'hang', 'hang', 'grind', 'hinge', 2, 1, 1.1),
  move('bent-row', 'Bent row', 'hang', 'hang', 'grind', 'pull', 3, 1, 1.2),
  move('b-stance-rdl', 'B-stance Romanian deadlift', 'hang', 'hang', 'grind', 'hinge', 2, 1, 1.1, {
    cue: BSTANCE_CUE,
  }),
  move('suitcase-lunge', 'Suitcase lunge', 'hang', 'hang', 'squat', 'lunge', 3, 1, 1.3, {
    doublesName: 'Double suitcase lunge',
  }),

  move('front-squat', 'Front squat', 'rack', 'rack', 'squat', 'squat', 1, 1, 1.5),
  move('rack-lunge', 'Rack lunge', 'rack', 'rack', 'squat', 'lunge', 1, 1, 1.4),
  move('goblet-squat', 'Goblet squat', 'rack', 'rack', 'squat', 'squat', 1, 1, 1.4, {
    doublesCompatible: false,
  }),
  move('b-stance-squat', 'B-stance squat', 'rack', 'rack', 'squat', 'squat', 1, 1, 1.4, {
    cue: BSTANCE_CUE,
  }),
  move(
    'bulgarian-split-squat',
    'Bulgarian split squat',
    'rack',
    'rack',
    'squat',
    'lunge',
    1,
    2,
    1.5
  ),
  move('reverse-lunge', 'Reverse lunge', 'rack', 'rack', 'squat', 'lunge', 1, 1, 1.4),
  move('curtsy-lunge', 'Curtsy lunge', 'rack', 'rack', 'squat', 'lunge', 1, 2, 1.4),
  move('lateral-lunge', 'Lateral lunge', 'rack', 'rack', 'squat', 'lunge', 1, 1, 1.3, {
    doublesCompatible: false,
  }),
  move('zercher-squat', 'Zercher squat', 'rack', 'rack', 'squat', 'squat', 1, 2, 1.5),
  move('box-squat', 'Box squat', 'rack', 'rack', 'squat', 'squat', 1, 1, 1.4, {
    doublesCompatible: false,
  }),
  move('palm-assisted-squat', 'Palm-assisted squat', 'rack', 'rack', 'squat', 'squat', 1, 1, 1.3, {
    doublesCompatible: false,
    cue: 'Goblet hold, one palm pressing the inside of the knee to open the hips at the bottom.',
  }),
  move('split-squat', 'Split squat', 'rack', 'rack', 'squat', 'lunge', 1, 1, 1.4),
  move('cossack-squat', 'Cossack squat', 'rack', 'rack', 'squat', 'lunge', 1, 2, 1.4, {
    doublesCompatible: false,
    cue: 'Sit into one hip with the other leg straight and the heel down, then switch sides.',
  }),
  move(
    'goblet-single-leg-box-squat',
    'Goblet single-leg box squat',
    'rack',
    'rack',
    'squat',
    'squat',
    1,
    3,
    1.5,
    { doublesCompatible: false }
  ),
  move('good-morning', 'Good morning', 'rack', 'rack', 'grind', 'hinge', 1, 1, 1.1),
  move('rack-hold', 'Rack hold', 'rack', 'rack', 'grind', 'carry', 1, 0, 0.15, { isHold: true }),
  move(
    'single-leg-abductor-box-squat',
    'Single-leg abductor box squat',
    'rack',
    'rack',
    'squat',
    'squat',
    1,
    3,
    1.5,
    {
      doublesCompatible: false,
      cue: 'Sit back to the box on one leg, knee tracking over the middle toes, outer hip working to stop the knee caving in.',
    }
  ),
  move('halo', 'Halo', 'rack', 'rack', 'grind', 'rotation', 1, 1, 0.8, {
    doublesCompatible: false,
  }),

  move('overhead-squat', 'Overhead squat', 'overhead', 'overhead', 'squat', 'squat', 2, 3, 1.9),
  move('overhead-lunge', 'Overhead lunge', 'overhead', 'overhead', 'squat', 'lunge', 2, 3, 1.8),
  move('windmill', 'Windmill', 'overhead', 'overhead', 'grind', 'core', 2, 3, 1.6, {
    doublesCompatible: false,
  }),
  move('get-up-sit-up', 'Get-up sit-up', 'overhead', 'overhead', 'grind', 'core', 2, 3, 1.5, {
    doublesCompatible: false,
  }),
  move('half-get-up', 'Half get-up', 'overhead', 'overhead', 'grind', 'core', 2, 2, 1.2, {
    doublesCompatible: false,
  }),
  move('low-windmill', 'Low windmill', 'overhead', 'overhead', 'grind', 'core', 2, 2, 1.4, {
    doublesCompatible: false,
  }),
  move(
    'kneeling-windmill',
    'Kneeling windmill',
    'overhead',
    'overhead',
    'grind',
    'core',
    2,
    2,
    1.3,
    { doublesCompatible: false }
  ),
  move('windmill-90-90', '90/90 windmill', 'overhead', 'overhead', 'grind', 'core', 2, 3, 1.5, {
    doublesCompatible: false,
  }),
  move('anyhow-windmill', 'Anyhow windmill', 'overhead', 'overhead', 'grind', 'core', 2, 2, 1.4, {
    doublesCompatible: false,
  }),
  move('double-windmill', 'Double windmill', 'overhead', 'overhead', 'grind', 'core', 2, 3, 1.8, {
    doublesOnly: true,
  }),
  move('get-up-lunge', 'Get-up lunge', 'overhead', 'overhead', 'grind', 'core', 2, 3, 1.5, {
    doublesCompatible: false,
  }),
  move('get-up-squat', 'Get-up squat', 'overhead', 'overhead', 'grind', 'core', 2, 3, 1.5, {
    doublesCompatible: false,
  }),
  move('waiter-walk', 'Waiter walk', 'overhead', 'overhead', 'grind', 'carry', 1, 2, 0.25, {
    isHold: true,
  }),
]

export function displayName(movement: ComplexMovement, bells: 'single' | 'double'): string {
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
