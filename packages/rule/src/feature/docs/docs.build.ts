import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { getDocPath } from "../../platform/scope/scope.pure.ts"
import type { Workspace } from "../../platform/workspace/workspace.build.ts"
import { makeLoadedConfigRule } from "../run/run.build.ts"
import { getRuleMarkdown } from "./docs.pure.ts"

export interface DocFile {
  readonly path: string
  readonly content: string
}

export const makeDocFiles = (workspace: Workspace): ReadonlyArray<DocFile> => [
  {
    path: "+rule/config/config.md",
    content: getRuleMarkdown({ rule: makeLoadedConfigRule(workspace.ruleSet).rule, file: "rule.config.ts" })
  },
  ...workspace.ruleSet.rules.map((loaded) => ({
    path: getDocPath({ loaded }),
    content: getRuleMarkdown({ rule: loaded.rule, file: loaded.file })
  }))
]

export const runStaleDocs = (workspace: Workspace): ReadonlyArray<string> =>
  makeDocFiles(workspace)
    .filter((doc) => {
      const path = join(workspace.ruleSet.root, doc.path)
      return !existsSync(path) || readFileSync(path, "utf8") !== doc.content
    })
    .map((doc) => doc.path)

export const runDocs = (workspace: Workspace): ReadonlyArray<string> => {
  const stale = runStaleDocs(workspace)
  for (const doc of makeDocFiles(workspace).filter((d) => stale.includes(d.path))) {
    const path = join(workspace.ruleSet.root, doc.path)
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, doc.content)
  }
  return stale
}
