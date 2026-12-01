import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { AnyCommentLint } from "./any-comment.rule-lint.ts"

export const NoCommentsRule = Rule.make({
  id: "no-comments",
  description: RuleDescription.make({
    title: "No comments",
    category: "Code style",
    summary: "Source has no comments. A name says what code does; a rule says why the codebase is shaped this way.",
    points: [
      "Rename until the comment is redundant, or extract a well-named function.",
      "A convention that needs explaining becomes a rule in `+reed/`, where it is documented and enforced.",
      "Allowed: `// @ts-expect-error`, and `// Arrange`, `// Act`, `// Assert` in tests."
    ],
    examples: [
      RuleExample.make({
        code: `export const getTotal = (prices: ReadonlyArray<number>) => prices.reduce((a, b) => a + b, 0)`
      }),
      RuleExample.make({
        title: "explains the code",
        code: `
          // sum the prices
          export const getTotal = (prices: ReadonlyArray<number>) => prices.reduce((a, b) => a + b, 0)
        `,
        flags: AnyCommentLint
      })
    ]
  }),
  linting: [AnyCommentLint]
})
