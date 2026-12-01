import { existsSync, readdirSync } from "node:fs"
import { dirname, join, relative, sep } from "node:path"
import { pathToFileURL } from "node:url"
import type { RuleConfig } from "../config/rule-config.make.ts"
import type { Rule } from "../rule/rule.make.ts"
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

export const loadRules = async (
  root: string,
  files: ReadonlyArray<string>,
  load: ModuleLoader = loadModule
): Promise<LoadedRules> => {
  const ruleFiles = files.filter((file) => /(^|\/)\+rule\/[^/]+\/[^/]+\.rule\.ts$/.test(file))
  const rules: Array<LoadedRule> = []
  const problems: Array<typeof FindingSchema.Type> = []
  const problem = (file: string, message: string) =>
    problems.push({ rule: "config", lint: "rule-location", engine: "config", file, message })
  for (const file of ruleFiles) {
    const segments = file.split("/")
    const name = segments.at(-1)?.replace(/\.rule\.ts$/, "")
    const folder = segments.at(-2)
    const module = await load(join(root, file))
    const exported = Object.values(module).filter((value): value is Rule => isTagged<Rule>(value, "Rule"))
    const rule = exported[0]
    if (exported.length !== 1 || rule === undefined) {
      problem(file, `A *.rule.ts exports exactly one Rule.make(…); this one exports ${exported.length}.`)
    } else if (rule.id !== folder || name !== folder) {
      problem(file, `Rule "${rule.id}" must live at +rule/${rule.id}/${rule.id}.rule.ts.`)
    } else {
      rules.push({ rule, file, scope: segments.slice(0, -3).join("/") })
    }
  }
  const strays = files.filter((file) => /(^|\/)\+rule\//.test(file) && !/\.(rule\.ts|md)$/.test(file))
  for (const file of strays) {
    problem(file, "A +rule/ folder only holds <id>/<id>.rule.ts and its generated <id>.md.")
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
