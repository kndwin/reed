import * as Rule from "@kndwin/rule/Rule"
import * as RuleDescription from "@kndwin/rule/RuleDescription"
import * as RuleExample from "@kndwin/rule/RuleExample"
import * as RuleLint from "@kndwin/rule/RuleLint"

const allowed = ["^//\\s*@ts-expect-error", "^// (Arrange|Act|Assert)$"]

export const AnyCommentLint = RuleLint.make({
  id: "any-comment",
  message: "No comments. Name things clearly, or write it in a rule.",
  pattern: { kind: "comment", not: { any: allowed.map((regex) => ({ regex })) } }
})

export const NoCommentsRule = Rule.make({
  id: "no-comments",
  description: RuleDescription.make({
    title: "No comments",
    summary: "Source has no comments. A name says what code does; a rule says why the codebase is shaped this way.",
    points: [
      "Rename until the comment is redundant, or extract a well-named function.",
      "A convention that needs explaining becomes a rule in `+rule/`, where it is documented and enforced.",
      "Allowed: `// @ts-expect-error`, and `// Arrange`, `// Act`, `// Assert` in tests."
    ],
    examples: [
      RuleExample.make({
        code: `export const getTotal = (prices: ReadonlyArray<number>) => prices.reduce((a, b) => a + b, 0)`
      }),
      RuleExample.make({
        title: "explains the code",
        code: `// sum the prices
export const getTotal = (prices: ReadonlyArray<number>) => prices.reduce((a, b) => a + b, 0)`,
        flags: AnyCommentLint
      })
    ]
  }),
  linting: [AnyCommentLint]
})
