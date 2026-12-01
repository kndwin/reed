import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { TestFileKind } from "./test.rule-file-kind.ts"
import { ArrangeActAssertLint } from "./arrange-act-assert.rule-lint.ts"

export const TestFilesRule = Rule.make({
  id: "test-files",
  description: RuleDescription.make({
    title: "Test files",
    category: "File kinds",
    summary: "A `*.test.ts` sits next to what it tests, and every test reads as `// Arrange`, `// Act`, `// Assert`.",
    examples: [
      RuleExample.make({
        code: `
          import { expect, it } from "vitest"
          import { getTotal } from "./cart.pure.ts"

          it("adds prices", () => {
            // Arrange
            const prices = [1, 2]
            // Act
            const total = getTotal(prices)
            // Assert
            expect(total).toBe(3)
          })
        `
      }),
      RuleExample.make({
        title: "no steps",
        code: `
          import { expect, it } from "vitest"
          import { getTotal } from "./cart.pure.ts"

          it("adds prices", () => {
            expect(getTotal([1, 2])).toBe(3)
          })
        `,
        flags: ArrangeActAssertLint
      })
    ]
  }),
  fileKinds: [TestFileKind],
  appliesTo: [TestFileKind],
  linting: [ArrangeActAssertLint]
})
