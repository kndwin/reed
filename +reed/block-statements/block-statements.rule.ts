import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { CurlyLint } from "./curly.rule-lint.ts"

export const BlockStatementsRule = Rule.make({
  id: "block-statements",
  description: RuleDescription.make({
    title: "Block statements",
    category: "Code style",
    summary: "An `if` or `else` body is always a block, even for one statement.",
    points: [
      "A one-line body still gets braces, so adding a second line never changes what the `if` guards.",
      "`else if` chains are fine: the `if` after `else` is its own statement."
    ],
    examples: [
      RuleExample.make({
        code: `
          export const run = (done: boolean) => {
            if (done) {
              return 1
            }
            return 0
          }
        `
      }),
      RuleExample.make({
        title: "else if",
        code: `
          export const run = (a: boolean, b: boolean) => {
            if (a) {
              return 1
            } else if (b) {
              return 2
            }
            return 0
          }
        `
      }),
      RuleExample.make({
        title: "bare if body",
        code: `
          export const run = (done: boolean) => {
            if (done) return 1
            return 0
          }
        `,
        flags: CurlyLint
      })
    ]
  }),
  linting: [CurlyLint]
})
