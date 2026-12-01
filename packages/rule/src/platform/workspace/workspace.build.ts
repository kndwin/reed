import { existsSync, readdirSync } from "node:fs"
import { dirname, join, relative, sep } from "node:path"
import { pathToFileURL } from "node:url"
import type { RuleConfig } from "../config/rule-config.make.ts"
import type { Rule } from "../rule/rule.make.ts"
import type { RuleFileKind } from "../rule/rule-file-kind.make.ts"
import type { RuleLint } from "../rule/rule-lint.make.ts"
import { getKindStem } from "../scope/scope.pure.ts"
import type { LoadedRule, RuleSet } from "../scope/scope.make.ts"
import * as RuleSetModule from "../scope/scope.make.ts"
import type { FindingSchema } from "../scope/scope.schema.ts"

export type ModuleLoader = (file: string) => Promise<Readonly<Record<string, unknown>>>

export const loadModule: ModuleLoader = (file) => import(pathToFileURL(file).href)

const skippedDirs = new Set(["node_modules", ".git", "dist"])

const toPosix = (path: string): string => path.split(sep).join("/")

export const scanFiles = (root: string): ReadonlyArray<string> => {
  const found: Array<string> = []
  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        const child = join(dir, entry.name)
        if (!skippedDirs.has(entry.name) && !existsSync(join(child, "rule.config.ts"))) {
          walk(child)
        }
      } else if (entry.isFile()) {
        found.push(toPosix(relative(root, join(dir, entry.name))))
      }
    }
  }
  walk(root)
  return found.toSorted()
}

export const scanRoot = (from: string): string => {
  let dir = from
  while (!existsSync(join(dir, "rule.config.ts"))) {
    const parent = dirname(dir)
    if (parent === dir) {
      throw new Error(`rule: no rule.config.ts in ${from} or any folder above it`)
    }
    dir = parent
  }
  return dir
}

const isTagged = <T>(value: unknown, tag: string): value is T =>
  typeof value === "object" && value !== null && "_tag" in value && value._tag === tag

export const loadConfig = async (root: string, load: ModuleLoader = loadModule): Promise<RuleConfig> => {
  const module = await load(join(root, "rule.config.ts"))
  if (!isTagged<RuleConfig>(module["default"], "RuleConfig")) {
    throw new Error("rule: rule.config.ts must `export default RuleConfig.make({ … })`")
  }
  return module["default"]
}

export interface LoadedRules {
  readonly rules: ReadonlyArray<LoadedRule>
  readonly problems: ReadonlyArray<typeof FindingSchema.Type>
}

const ruleFolderFile = /(?:^|\/)\+rule\/([^/]+)\/([^/]+)$/

const loadSingleExport = async <T>(
  root: string,
  file: string,
  tag: string,
  load: ModuleLoader
): Promise<{ readonly value: T | undefined; readonly count: number }> => {
  const values = Object.values(await load(join(root, file)))
  const value = values.find((v): v is T => isTagged<T>(v, tag))
  return { value: (values.length === 1 && value) || undefined, count: values.length }
}

export const loadRules = async (
  root: string,
  files: ReadonlyArray<string>,
  load: ModuleLoader = loadModule
): Promise<LoadedRules> => {
  const inRuleFolders = files.filter((file) => /(^|\/)\+rule\//.test(file))
  const rules: Array<LoadedRule> = []
  const problems: Array<typeof FindingSchema.Type> = []
  const problem = (file: string, message: string) =>
    problems.push({ rule: "config", lint: "rule-files", engine: "config", file, message })
  const kinds = new Set<RuleFileKind>()
  const lints = new Set<RuleLint>()
  const ruleFiles: Array<{ readonly file: string; readonly folder: string }> = []
  for (const file of inRuleFolders) {
    const match = file.match(ruleFolderFile)
    const folder = match?.[1] ?? ""
    const name = match?.[2] ?? ""
    if (match === null) {
      problem(file, "A +rule/ folder holds one folder per rule, and each rule folder is flat.")
    } else if (name === `${folder}.rule.ts`) {
      ruleFiles.push({ file, folder })
    } else if (name.endsWith(".rule-file-kind.ts")) {
      const { value, count } = await loadSingleExport<RuleFileKind>(root, file, "RuleFileKind", load)
      const stem = name.replace(/\.rule-file-kind\.ts$/, "")
      if (value === undefined) {
        problem(
          file,
          `A *.rule-file-kind.ts exports exactly one RuleFileKind.make(…); this one exports ${count} value(s).`
        )
      } else if (getKindStem({ kind: value }) !== stem) {
        problem(file, `This kind belongs in ${getKindStem({ kind: value })}.rule-file-kind.ts.`)
      } else {
        kinds.add(value)
      }
    } else if (name.endsWith(".rule-lint.ts")) {
      const { value, count } = await loadSingleExport<RuleLint>(root, file, "RuleLint", load)
      const stem = name.replace(/\.rule-lint\.ts$/, "")
      if (value === undefined) {
        problem(file, `A *.rule-lint.ts exports exactly one RuleLint.make(…); this one exports ${count} value(s).`)
      } else if (value.id !== stem) {
        problem(file, `Lint "${value.id}" belongs in ${value.id}.rule-lint.ts.`)
      } else {
        lints.add(value)
      }
    } else {
      problem(file, `A rule folder holds ${folder}.rule.ts, *.rule-file-kind.ts and *.rule-lint.ts files only.`)
    }
  }
  for (const { file, folder } of ruleFiles) {
    const { value: rule, count } = await loadSingleExport<Rule>(root, file, "Rule", load)
    if (rule === undefined) {
      problem(file, `A *.rule.ts exports exactly one Rule.make(…); this one exports ${count} value(s).`)
      continue
    }
    if (rule.id !== folder) {
      problem(file, `Rule "${rule.id}" must live at +rule/${rule.id}/${rule.id}.rule.ts.`)
      continue
    }
    const inline = [
      ...[...rule.fileKinds, ...(rule.appliesTo ?? [])]
        .filter((kind) => !kinds.has(kind))
        .map((kind) => `kind ${kind.name ?? kind.suffix} (move it to ${getKindStem({ kind })}.rule-file-kind.ts)`),
      ...rule.linting
        .filter((lint) => !lints.has(lint))
        .map((lint) => `lint ${lint.id} (move it to ${lint.id}.rule-lint.ts)`)
    ]
    if (inline.length > 0) {
      problem(file, `Declare every kind and lint in its own file: ${inline.join(", ")}.`)
      continue
    }
    rules.push({ rule, file, scope: file.split("/").slice(0, -3).join("/") })
  }
  return { rules, problems }
}

export interface Workspace {
  readonly ruleSet: RuleSet
  readonly files: ReadonlyArray<string>
  readonly problems: ReadonlyArray<typeof FindingSchema.Type>
}

export const loadWorkspace = async (from: string, load: ModuleLoader = loadModule): Promise<Workspace> => {
  const root = scanRoot(from)
  const files = scanFiles(root)
  const config = await loadConfig(root, load)
  const { rules, problems } = await loadRules(root, files, load)
  return { ruleSet: RuleSetModule.make({ root, config, rules }), files, problems }
}
