// Refactor.HyroxRng — flag bare Math.random() inside the Hyrox /
// genetic-algorithm engine. Pattern B (AST findAll).
//
// CLAUDE.md gotcha codified: `fisherYatesShuffle`,
// `solveWithGeneticAlgorithm`, and the `generateHyrox*Workout`
// functions take an injectable `rng: () => number = Math.random`.
// New code in these files MUST thread it through, never call
// `Math.random()` directly, or deterministic-test reproducibility
// breaks.
//
// File scope is configured via `defineCheck.files.pathPattern` so
// the engine pre-filters before invoking `run()`. The wrapper
// (`lib/seededRng.ts`) is intentionally outside the scope so the
// generator helper itself can call Math.random.

import {
  Category,
  Severity,
  defineCheck,
  type IdentifierReferenceNode,
  type MemberExpressionNode,
} from '@cofferdam/check-sdk'

export default defineCheck({
  id: 'Refactor.HyroxRng',
  category: Category.Refactor,
  basePriority: 18,
  defaultSeverity: Severity.High,
  explanation:
    'Bare Math.random() in the Hyrox / genetic-algorithm engine breaks ' +
    'deterministic-test reproducibility. Thread the injected ' +
    '`rng: () => number = Math.random` parameter through new helpers instead.',
  files: {
    extensions: ['ts'],
    pathPattern: 'lib/{hyrox*,geneticAlgorithm}.ts',
    excludePatterns: ['**/*.test.ts'],
  },
  run(file, ctx) {
    if (!file.ast) return
    for (const call of file.ast.findAll('CallExpression')) {
      if (!isMathRandomCallee(call.callee)) continue
      ctx.report({
        message:
          'Math.random() called directly — thread the injected `rng` parameter through this helper instead.',
        span: call.span,
      })
    }
  },
})

/**
 * True when `callee` is the static expression `Math.random`. Matches:
 *   `Math.random()`              → MemberExpression(object=Math, property="random", computed=false)
 *   `Math["random"]()`           → MemberExpression(object=Math, property="random", computed=true)
 * Does not match:
 *   `random()`                   → IdentifierReference (not a member expression)
 *   `someObj.random()`           → object isn't `Math`
 *   `(0, Math.random)()`         → callee is SequenceExpression (out of v0 union — not flagged here)
 */
function isMathRandomCallee(callee: unknown): boolean {
  if (!callee || typeof callee !== 'object') return false
  const node = callee as { kind?: string }
  if (node.kind !== 'MemberExpression') return false
  const me = callee as MemberExpressionNode
  if (me.property !== 'random') return false
  if (me.object.kind !== 'IdentifierReference') return false
  return (me.object as IdentifierReferenceNode).name === 'Math'
}
