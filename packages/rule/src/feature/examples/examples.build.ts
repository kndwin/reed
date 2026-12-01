import type { BuiltinLint } from "../../platform/rule/rule-lint.make.ts"
import type { RuleExample } from "../../platform/rule/rule-example.make.ts"
import type { LoadedRule, RuleSet } from "../../platform/scope/scope.make.ts"
import type { FindingSchema } from "../../platform/scope/scope.schema.ts"
import { runSourceLints, runTreeLints, runVirtualBuiltinLints } from "../run/run.build.ts"

type Finding = typeof FindingSchema.Type

export interface ExampleResult {
  readonly rule: string
  readonly index: number
  readonly example: RuleExample
  readonly file: string
  readonly expected: string | undefined
  readonly findings: ReadonlyArray<Finding>
  readonly ok: boolean
}

export interface CoverageResult {
  readonly rule: string
  readonly lint: string
  readonly ok: boolean
}

const getDefaultFile = (loaded: LoadedRule): string => {
  const kind = loaded.rule.appliesTo?.[0] ?? loaded.rule.fileKinds[0]
  const prefix = (loaded.scope !== "" && `${loaded.scope}/`) || ""
  const name = kind?.name ?? `example${kind?.suffix ?? ".ts"}`
  return `${prefix}packages/example/src/feature/example/${name}`
}

export const runExample = (
  ruleSet: RuleSet,
  loaded: LoadedRule,
  example: RuleExample,
  index: number
): ExampleResult => {
  const file = example.file ?? getDefaultFile(loaded)
  const findings = runExampleFindings(ruleSet, loaded, example, file)
  const expected = example.flags?.id
  const ok =
    (expected === undefined && findings.length === 0) ||
    (expected !== undefined && findings.some((f) => f.lint === expected))
  return { rule: loaded.rule.id, index, example, file, expected, findings, ok }
}

export const runExampleFindings = (
  ruleSet: RuleSet,
  loaded: LoadedRule,
  example: RuleExample,
  file: string
): ReadonlyArray<Finding> => {
  if (example.files !== undefined) {
    return runTreeLints(ruleSet, example.files, [loaded])
  }
  const source = { file, code: example.code ?? "" }
  const builtins = loaded.rule.linting
    .filter((lint): lint is BuiltinLint => lint.engine === "builtin")
    .map((lint) => ({ loaded, lint }))
  return [...runSourceLints(ruleSet, source, [loaded]), ...runVirtualBuiltinLints([source], builtins)]
}

export const runExamples = (ruleSet: RuleSet, loaded: LoadedRule): ReadonlyArray<ExampleResult> =>
  loaded.rule.description.examples.map((example, index) => runExample(ruleSet, loaded, example, index))

export const runCoverage = (loaded: LoadedRule, results: ReadonlyArray<ExampleResult>): ReadonlyArray<CoverageResult> =>
  loaded.rule.linting.map((lint) => ({
    rule: loaded.rule.id,
    lint: lint.id,
    ok: results.some((r) => r.expected === lint.id && r.ok)
  }))
