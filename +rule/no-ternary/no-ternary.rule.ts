import * as Rule from "@kndwin/rule/Rule"
import * as RuleDescription from "@kndwin/rule/RuleDescription"
import * as RuleExample from "@kndwin/rule/RuleExample"
import * as RuleLint from "@kndwin/rule/RuleLint"

export const NoTernaryLint = RuleLint.make({
  id: "use-match",
  message: "No ternaries. Branch with Match from effect.",
  builtin: "no-ternary"
})

export const NoTernaryRule = Rule.make({
  id: "no-ternary",
  description: RuleDescription.make({
    title: "No ternaries",
    summary: "Code never uses `a ? b : c`. Every branch that produces a value goes through `Match` from `effect`.",
    table: {
      head: ["instead of", "write"],
      rows: [
        [
          '`done ? "Done" : "Todo"`',
          '`Match.value(done).pipe(Match.when(true, () => "Done"), Match.orElse(() => "Todo"))`'
        ],
        ["`x === undefined ? a : b(x)`", "`Match.value(x).pipe(Match.when(undefined, () => a), Match.orElse(b))`"]
      ]
    },
    points: [
      "On a union, finish with `Match.exhaustive`; otherwise with `Match.orElse`.",
      "Type-level conditionals (`T extends U ? X : Y`) are types, not branches, and are allowed.",
      "`if` statements are fine where a branch returns early."
    ],
    examples: [
      RuleExample.make({
        code: `import { Match } from "effect"

export const label = (done: boolean) =>
  Match.value(done).pipe(
    Match.when(true, () => "Done"),
    Match.orElse(() => "Todo")
  )
export type Label<T> = T extends true ? "Done" : "Todo"`
      }),
      RuleExample.make({
        title: "a ternary",
        code: `export const label = (done: boolean) => (done ? "Done" : "Todo")`,
        flags: NoTernaryLint
      })
    ]
  }),
  linting: [NoTernaryLint]
})
