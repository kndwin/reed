import type { Page } from "../../platform/content/content.schema.ts"
import { getRulePage, getRules, getSourceFiles } from "./catalog.pure.ts"

export const ruleModules: Record<string, Record<string, unknown>> = import.meta.glob(
  [
    "../../../../../packages/reed/registry/*/*.rule.ts",
    "../../../../../+reed/*/*.rule.ts",
    "../../../../../apps/*/+reed/*/*.rule.ts"
  ],
  { eager: true }
)

export const ruleSources: Record<string, string> = import.meta.glob(
  ["../../../../../packages/reed/registry/*/*.ts", "../../../../../+reed/*/*.ts", "../../../../../apps/*/+reed/*/*.ts"],
  { eager: true, query: "?raw", import: "default" }
)

export const rulePages: ReadonlyArray<Page> = getRules({ modules: ruleModules }).map(({ rule, origin }) =>
  getRulePage({ rule, origin, files: getSourceFiles({ sources: ruleSources, folder: origin.folder }) })
)
