import type { Page } from "../../platform/content/content.schema.ts"
import { getCatalogPage, getRepoPath, getRulePage, getRules, getSourceFiles } from "./catalog.pure.ts"

const globbedModules: Record<string, Record<string, unknown>> = import.meta.glob(
  [
    "../../../../../packages/reed/registry/*/*.rule.ts",
    "../../../../../+reed/*/*.rule.ts",
    "../../../../../apps/*/+reed/*/*.rule.ts"
  ],
  { eager: true }
)

const globbedSources: Record<string, string> = import.meta.glob(
  ["../../../../../packages/reed/registry/*/*.ts", "../../../../../+reed/*/*.ts", "../../../../../apps/*/+reed/*/*.ts"],
  { eager: true, query: "?raw", import: "default" }
)

const location = { base: "apps/docs/src/feature/catalog", root: "apps/docs" }

export const ruleModules: Record<string, Record<string, unknown>> = Object.fromEntries(
  Object.entries(globbedModules).map(([path, module]) => [getRepoPath({ path, ...location }), module])
)

export const ruleSources: Record<string, string> = Object.fromEntries(
  Object.entries(globbedSources).map(([path, code]) => [getRepoPath({ path, ...location }), code])
)

const rules = getRules({ modules: ruleModules })

export const rulePages: ReadonlyArray<Page> = [
  getCatalogPage({ rules }),
  ...rules.map(({ rule, origin }) =>
    getRulePage({ rule, origin, files: getSourceFiles({ sources: ruleSources, folder: origin.folder }) })
  )
]
