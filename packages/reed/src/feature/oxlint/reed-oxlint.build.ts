import { join } from "node:path"
import type { OxlintConfig } from "oxlint"
import type { ReedConfig } from "../../platform/config/reed-config.make.ts"
import type { BuiltinLint } from "../../platform/rule/rule-lint.make.ts"
import { loadWorkspace } from "../../platform/workspace/workspace.build.ts"
import { makeLoadedConfigRule } from "../../platform/run/run.build.ts"

const pluginPath = join(import.meta.dirname, "plugin.build.ts")

const getSourceGlobs = (config: ReedConfig, scope: string): ReadonlyArray<string> => [
  ...config.workspace.roots.flatMap((root) =>
    config.workspace.sourceDirs.map((dir) => [scope, root, dir, "**", "*.{ts,tsx}"].filter((s) => s !== "").join("/"))
  ),
  ...config.workspace.include.filter((glob) => scope === "" || glob.startsWith(`${scope}/`))
]

export const make = async (config: ReedConfig, base: OxlintConfig = {}): Promise<OxlintConfig> => {
  const { ruleSet } = await loadWorkspace(process.cwd())
  const configRule = makeLoadedConfigRule(ruleSet)
  const checks = [configRule, ...ruleSet.rules].flatMap((loaded) =>
    loaded.rule.linting.filter((lint) => lint.engine === "check").map((lint) => `reed/${loaded.rule.id}/${lint.id}`)
  )
  const builtins = ruleSet.rules.flatMap((loaded) =>
    loaded.rule.linting
      .filter((lint): lint is BuiltinLint => lint.engine === "builtin")
      .map((lint) => ({ files: [...getSourceGlobs(config, loaded.scope)], rules: { [lint.builtin]: lint.options } }))
  )
  return {
    ...base,
    jsPlugins: [...(base.jsPlugins ?? []), pluginPath],
    ignorePatterns: [...(base.ignorePatterns ?? []), ...config.workspace.ignore],
    rules: { ...base.rules, ...Object.fromEntries(checks.map((id) => [id, "error" as const])) },
    overrides: [...(base.overrides ?? []), ...builtins] as OxlintConfig["overrides"] & {}
  }
}
