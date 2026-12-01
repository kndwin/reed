import { relative, sep } from "node:path"
import type { AstNode, CheckLint, Comment } from "../../platform/rule/rule-lint.make.ts"
import { getKind, getRulesForFile, getSourceLocation } from "../../platform/scope/scope.pure.ts"
import { loadWorkspace } from "../../platform/workspace/workspace.build.ts"
import { makeLoadedConfigRule } from "../run/run.build.ts"

interface OxlintContext {
  readonly filename: string
  readonly sourceCode: {
    readonly getAllComments: () => ReadonlyArray<{
      readonly value: string
      readonly start?: number
      readonly end?: number
      readonly range?: readonly [number, number]
    }>
  }
  readonly report: (descriptor: { readonly node: unknown; readonly message: string }) => void
}

const workspace = await loadWorkspace(process.cwd())
const { ruleSet } = workspace
const configRule = makeLoadedConfigRule(ruleSet)

const toComment = (c: ReturnType<OxlintContext["sourceCode"]["getAllComments"]>[number]): Comment => ({
  value: c.value,
  start: c.start ?? c.range?.[0] ?? 0,
  end: c.end ?? c.range?.[1] ?? 0
})

const entries = [configRule, ...ruleSet.rules].flatMap((loaded) =>
  loaded.rule.linting
    .filter((lint): lint is CheckLint => lint.engine === "check")
    .map(
      (lint) =>
        [
          `${loaded.rule.id}/${lint.id}`,
          {
            meta: { type: "problem", docs: { description: lint.message } },
            create: (context: OxlintContext) => {
              const file = relative(ruleSet.root, context.filename).split(sep).join("/")
              const governed = getSourceLocation({ config: ruleSet.config, file }) !== undefined
              const applies = loaded === configRule || getRulesForFile({ ruleSet, file }).includes(loaded)
              if (!governed || !applies) {
                return {}
              }
              const see =
                (loaded === configRule && "+rule/config/config.md") || loaded.file.replace(/\.rule\.ts$/, ".md")
              return lint.check({
                filename: file,
                kind: getKind({ ruleSet, file }),
                comments: () => context.sourceCode.getAllComments().map(toComment),
                report: (node: AstNode, message?: string) =>
                  context.report({ node, message: `${message ?? lint.message} See ${see}.` })
              })
            }
          }
        ] as const
    )
)

export const ruleIds = entries.map(([id]) => id)

export default { meta: { name: "rule" }, rules: Object.fromEntries(entries) }
