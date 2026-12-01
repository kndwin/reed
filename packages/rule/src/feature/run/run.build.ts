import { spawnSync } from "node:child_process"
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { createRequire } from "node:module"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { Lang, parse } from "@ast-grep/napi"
import { parseSync } from "oxc-parser"
import * as ConfigRule from "../../platform/config/config-rule.make.ts"
import type { Rule } from "../../platform/rule/rule.make.ts"
import type {
  AstNode,
  BuiltinLint,
  CheckLint,
  Comment,
  PatternLint,
  TreeFinding,
  TreeLint
} from "../../platform/rule/rule-lint.make.ts"
import type { LoadedRule, RuleSet } from "../../platform/scope/scope.make.ts"
import { getDocPath, getGovernedFiles, getKind, getLine, getRulesForFile } from "../../platform/scope/scope.pure.ts"
import { isInScope } from "../../platform/scope/scope.pure.predicate.ts"
import type { FindingSchema } from "../../platform/scope/scope.schema.ts"

type Finding = typeof FindingSchema.Type

export interface Source {
  readonly file: string
  readonly code: string
}

const getSee = (loaded: LoadedRule): string => {
  if (loaded.rule.id === "config") {
    return " See +rule/config/config.md."
  }
  return ` See ${getDocPath({ loaded })}.`
}

export const makeLoadedConfigRule = (ruleSet: RuleSet): LoadedRule => ({
  rule: ConfigRule.make(ruleSet.config),
  file: "rule.config.ts",
  scope: ""
})

export const makeAllRules = (ruleSet: RuleSet): ReadonlyArray<LoadedRule> => [
  makeLoadedConfigRule(ruleSet),
  ...ruleSet.rules
]

const isNode = (value: unknown): value is AstNode =>
  typeof value === "object" && value !== null && typeof (value as { type?: unknown }).type === "string"

const walk = (node: AstNode, parent: AstNode | undefined, visit: (node: AstNode) => void): void => {
  Object.defineProperty(node, "parent", { value: parent, enumerable: false, configurable: true, writable: true })
  visit(node)
  for (const [key, value] of Object.entries(node)) {
    if (key === "parent") {
      continue
    }
    if (Array.isArray(value)) {
      for (const child of value) {
        if (isNode(child)) {
          walk(child, node, visit)
        }
      }
    } else if (isNode(value)) {
      walk(value, node, visit)
    }
  }
}

export const runCheckLints = (
  ruleSet: RuleSet,
  source: Source,
  lints: ReadonlyArray<{ readonly loaded: LoadedRule; readonly lint: CheckLint }>
): ReadonlyArray<Finding> => {
  if (lints.length === 0) {
    return []
  }
  const parsed = parseSync(source.file, source.code)
  const comments: ReadonlyArray<Comment> = parsed.comments
  const kind = getKind({ ruleSet, file: source.file })
  const findings: Array<Finding> = []
  const visitors = lints.map(({ loaded, lint }) =>
    lint.check({
      filename: source.file,
      kind,
      comments: () => comments,
      report: (node, message) =>
        findings.push({
          rule: loaded.rule.id,
          lint: lint.id,
          engine: "check",
          file: source.file,
          line: getLine({ text: source.code, offset: node.start }),
          message: `${message ?? lint.message}${getSee(loaded)}`
        })
    })
  )
  walk(parsed.program as unknown as AstNode, undefined, (node) => {
    for (const visitor of visitors) {
      visitor[node.type]?.(node)
    }
  })
  return findings
}

export const runPatternLints = (
  source: Source,
  lints: ReadonlyArray<{ readonly loaded: LoadedRule; readonly lint: PatternLint }>
): ReadonlyArray<Finding> => {
  if (lints.length === 0) {
    return []
  }
  const lang = (source.file.endsWith(".tsx") && Lang.Tsx) || Lang.TypeScript
  const root = parse(lang, source.code).root()
  return lints.flatMap(({ loaded, lint }) =>
    root.findAll({ rule: lint.pattern as never }).map((node) => ({
      rule: loaded.rule.id,
      lint: lint.id,
      engine: "pattern" as const,
      file: source.file,
      line: node.range().start.line + 1,
      message: `${lint.message}${getSee(loaded)}`
    }))
  )
}

const toTreeFinding = (found: string | TreeFinding): TreeFinding => {
  if (typeof found === "string") {
    return { file: found }
  }
  return found
}

export const runTreeLints = (
  ruleSet: RuleSet,
  files: ReadonlyArray<string>,
  rules: ReadonlyArray<LoadedRule>
): ReadonlyArray<Finding> =>
  rules.flatMap((loaded) => {
    const inScope = files.filter((file) => isInScope({ scope: loaded.scope, file }))
    const applies = inScope.filter((file) => getRulesForFile({ ruleSet, file }).includes(loaded))
    const scoped = (loaded.rule.id === "config" && inScope) || applies
    return loaded.rule.linting
      .filter((lint): lint is TreeLint => lint.engine === "tree")
      .flatMap((lint) =>
        lint.tree({ files: scoped, kindOf: (file) => getKind({ ruleSet, file }) }).map((found) => {
          const { file, message } = toTreeFinding(found)
          return {
            rule: loaded.rule.id,
            lint: lint.id,
            engine: "tree" as const,
            file,
            message: `${message ?? lint.message}${getSee(loaded)}`
          }
        })
      )
  })

const require = createRequire(import.meta.url)

const oxlintBin = (): string => join(dirname(require.resolve("oxlint/package.json")), "bin", "oxlint")

const OxlintReport = (
  output: string
): ReadonlyArray<{
  readonly code: string
  readonly filename: string
  readonly message: string
  readonly labels?: ReadonlyArray<{ readonly span: { readonly line: number } }>
}> => JSON.parse(output || "{}").diagnostics ?? []

const builtinCode = (code: string): string => code.match(/\(([^)]+)\)$/)?.[1] ?? code

export const runBuiltinLints = (
  cwd: string,
  sources: ReadonlyArray<Source>,
  lints: ReadonlyArray<{ readonly loaded: LoadedRule; readonly lint: BuiltinLint; readonly files: ReadonlySet<string> }>
): ReadonlyArray<Finding> => {
  if (lints.length === 0 || sources.length === 0) {
    return []
  }
  const dir = mkdtempSync(join(tmpdir(), "rule-builtins-"))
  try {
    const rules = Object.fromEntries(lints.map(({ lint }) => [lint.builtin, lint.options]))
    const categories = Object.fromEntries(
      ["correctness", "suspicious", "pedantic", "perf", "restriction", "style", "nursery"].map((c) => [c, "off"])
    )
    writeFileSync(join(dir, "oxlintrc.json"), JSON.stringify({ categories, rules }))
    const result = spawnSync(
      oxlintBin(),
      ["-c", join(dir, "oxlintrc.json"), "--format", "json", ...sources.map((s) => s.file)],
      { cwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
    )
    return OxlintReport(result.stdout).flatMap((d) => {
      const id = builtinCode(d.code)
      return lints
        .filter(({ lint, files }) => lint.builtin === id && files.has(d.filename))
        .map(({ loaded, lint }) => ({
          rule: loaded.rule.id,
          lint: lint.id,
          engine: "builtin" as const,
          file: d.filename,
          line: d.labels?.[0]?.span.line ?? 1,
          message: `${lint.message || d.message}${getSee(loaded)}`
        }))
    })
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

export const runVirtualBuiltinLints = (
  sources: ReadonlyArray<Source>,
  lints: ReadonlyArray<{ readonly loaded: LoadedRule; readonly lint: BuiltinLint }>
): ReadonlyArray<Finding> => {
  const dir = mkdtempSync(join(tmpdir(), "rule-examples-"))
  try {
    for (const source of sources) {
      mkdirSync(dirname(join(dir, source.file)), { recursive: true })
      writeFileSync(join(dir, source.file), source.code)
    }
    const files = new Set(sources.map((s) => s.file))
    return runBuiltinLints(
      dir,
      sources,
      lints.map((l) => ({ ...l, files }))
    )
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

const lintsOf = <E extends string>(rules: ReadonlyArray<LoadedRule>, engine: E) =>
  rules.flatMap((loaded) =>
    loaded.rule.linting
      .filter((lint) => lint.engine === engine)
      .map((lint) => ({ loaded, lint: lint as Extract<Rule["linting"][number], { engine: E }> }))
  )

export const runSourceLints = (
  ruleSet: RuleSet,
  source: Source,
  rules: ReadonlyArray<LoadedRule>
): ReadonlyArray<Finding> => [
  ...runCheckLints(ruleSet, source, lintsOf(rules, "check")),
  ...runPatternLints(source, lintsOf(rules, "pattern"))
]

export const runWorkspace = (ruleSet: RuleSet, files: ReadonlyArray<string>): ReadonlyArray<Finding> => {
  const governed = getGovernedFiles({ config: ruleSet.config, files })
  const all = makeAllRules(ruleSet)
  const configRule = all[0]
  const sources = governed.map((file) => ({ file, code: readFileSync(join(ruleSet.root, file), "utf8") }))
  const perFile = sources.flatMap((source) => {
    const rules = [
      ...((configRule !== undefined && [configRule]) || []),
      ...getRulesForFile({ ruleSet, file: source.file })
    ]
    return runSourceLints(ruleSet, source, rules)
  })
  const builtins = lintsOf(ruleSet.rules, "builtin").map(({ loaded, lint }) => ({
    loaded,
    lint,
    files: new Set(governed.filter((file) => getRulesForFile({ ruleSet, file }).includes(loaded)))
  }))
  return [
    ...perFile,
    ...runTreeLints(ruleSet, governed, all),
    ...runBuiltinLints(ruleSet.root, sources, builtins)
  ].toSorted((a, b) => a.file.localeCompare(b.file) || (a.line ?? 0) - (b.line ?? 0))
}
