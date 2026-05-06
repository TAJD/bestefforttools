// cofferdam-ignore-file: Design.OrphanExport: plugin entry point — loaded dynamically via cofferdam.toml `plugins = [...]`, never statically imported
// Project.UseApiErrorHelper — flag inline NextResponse.json error responses
// inside app/api route handlers. Pattern B (AST findAll).
//
// CLAUDE.md codified: "API route error handling follows a fixed shape:
// WorkoutValidationError -> 400 VALIDATION_ERROR, SyntaxError -> 400
// PARSE_ERROR, fallback console.error + 500 INTERNAL_ERROR. Use the shared
// helper if one exists; if not and you're authoring the third copy, extract it.
// (eligible for a custom cofferdam check)"
//
// The shared helper is `workoutErrorResponse(err, label)` in
// `lib/apiResponses.ts`. Three of five routes already use it; this check
// enforces it for any new routes that regress to inline construction.

import {
  Category,
  Severity,
  defineCheck,
  type CallExpressionNode,
  type IdentifierReferenceNode,
  type MemberExpressionNode,
  type ObjectExpressionNode,
} from '@cofferdam/check-sdk'

// File paths cofferdam normalises to forward-slashes on every host (per
// SourceFile.path). Match the same glob the FileScope above declares —
// kept in sync deliberately.
const IN_SCOPE = /\/app\/api\/[^/]+(?:\/[^/]+)*\/route\.ts$/

// Matches `status: 400`, `status: 500`, etc. inside the options object
// text slice. Conservative: only fires on numeric literals >= 400.
const STATUS_ERR_RE = /\bstatus\s*:\s*([45]\d{2})\b/

export default defineCheck({
  id: 'Project.UseApiErrorHelper',
  category: Category.Refactor,
  basePriority: 15,
  defaultSeverity: Severity.Medium,
  explanation:
    'Inline error responses in app/api route handlers should use ' +
    '`workoutErrorResponse(err, label)` from `lib/apiResponses.ts` instead of ' +
    'constructing `NextResponse.json({error: ...}, {status: >= 400})` by hand. ' +
    'The shared helper covers the standard trio: WorkoutValidationError -> 400, ' +
    'SyntaxError -> 400, fallback console.error + 500.',
  files: {
    extensions: ['ts'],
    pathPattern: 'app/api/**/route.ts',
    excludePatterns: ['**/*.test.ts'],
  },
  run(file, ctx) {
    if (!file.ast) return
    // Workaround for cofferdam #20: FileScope.pathPattern is parsed but
    // doesn't filter at run time, so the engine invokes this plugin on
    // every TS file. Re-apply the scope ourselves until the engine fix lands.
    if (!IN_SCOPE.test(file.path)) return

    for (const call of file.ast.findAll('CallExpression')) {
      if (!isNextResponseJsonCallee(call.callee)) continue
      const statusCode = secondArgStatusCode(call.arguments, file.text)
      if (statusCode === undefined || statusCode < 400) continue
      ctx.report({
        message:
          'Inline error response — use `workoutErrorResponse(err, label)` from `lib/apiResponses.ts` instead.',
        span: call.span,
      })
    }
  },
})

/**
 * True when `callee` is the static expression `NextResponse.json`. Matches:
 *   `NextResponse.json(...)`     → MemberExpression(object=NextResponse, property="json")
 * Does not match:
 *   `json(...)`                  → IdentifierReference
 *   `response.json(...)`         → object isn't `NextResponse`
 */
function isNextResponseJsonCallee(callee: unknown): boolean {
  if (!callee || typeof callee !== 'object') return false
  const node = callee as { kind?: string }
  if (node.kind !== 'MemberExpression') return false
  const me = callee as MemberExpressionNode
  if (me.property !== 'json') return false
  if (me.object.kind !== 'IdentifierReference') return false
  return (me.object as IdentifierReferenceNode).name === 'NextResponse'
}

/**
 * Extracts the numeric status code from the second argument when it is an
 * ObjectExpression containing a statically-determinable `status` property
 * with a numeric literal value >= 400.
 *
 * Returns `undefined` when:
 *   - There is no second argument
 *   - The second argument is not an ObjectExpression
 *   - The `status` value is a variable or computed expression (false-negative
 *     preference: conservative to avoid false positives)
 *
 * Uses a hybrid approach: AST-gates on ObjectExpression kind, then regex-scans
 * the source slice for `status: NNN` because `ObjectExpressionNode.properties`
 * exposes `readonly AstNode[]` with no `Property` kind in the v0 SDK surface,
 * leaving no purely-typed way to walk individual property key/value pairs.
 */
function secondArgStatusCode(
  args: CallExpressionNode['arguments'],
  fileText: string
): number | undefined {
  const second = args[1]
  if (!second) return undefined
  if (second.kind !== 'ObjectExpression') return undefined
  const obj = second as ObjectExpressionNode
  const slice = fileText.slice(obj.span.start_byte, obj.span.end_byte)
  const match = STATUS_ERR_RE.exec(slice)
  if (!match) return undefined
  const code = parseInt(match[1] ?? '', 10)
  return isNaN(code) ? undefined : code
}
