import * as Rule from "@kndwin/rule/Rule"
import * as RuleDescription from "@kndwin/rule/RuleDescription"
import * as RuleExample from "@kndwin/rule/RuleExample"
import * as RuleFileKind from "@kndwin/rule/RuleFileKind"
import * as RuleLint from "@kndwin/rule/RuleLint"

export const TestFileKind = RuleFileKind.make({ suffix: ".test.ts", test: true })

const order = ["Arrange", "Act", "Assert"]

const isTestCall = (callee: any): boolean =>
  (callee?.type === "Identifier" && (callee.name === "it" || callee.name === "test")) ||
  (callee?.type === "MemberExpression" && callee.object?.name === "it" && callee.property?.name === "effect")

export const ArrangeActAssertLint = RuleLint.make({
  id: "arrange-act-assert",
  message: "A test is three steps: // Arrange, // Act, // Assert, in that order.",
  check: ({ comments, report }) => ({
    CallExpression: (node) => {
      const body = node.arguments?.at(-1)
      if (!isTestCall(node.callee) || !/Function/.test(body?.type ?? "")) {
        return
      }
      const marks = comments()
        .filter((c) => c.start >= body.start && c.end <= body.end)
        .map((c) => c.value.trim())
      if (marks.join(",") !== order.join(",")) {
        report(node)
      }
    }
  })
})

export const TestFilesRule = Rule.make({
  id: "test-files",
  description: RuleDescription.make({
    title: "Test files",
    summary: "A `*.test.ts` sits next to what it tests, and every test reads as `// Arrange`, `// Act`, `// Assert`.",
    examples: [
      RuleExample.make({
        code: `import { expect, it } from "vitest"
import { getTotal } from "./cart.pure.ts"

it("adds prices", () => {
  // Arrange
  const prices = [1, 2]
  // Act
  const total = getTotal(prices)
  // Assert
  expect(total).toBe(3)
})`
      }),
      RuleExample.make({
        title: "no steps",
        code: `import { expect, it } from "vitest"
import { getTotal } from "./cart.pure.ts"

it("adds prices", () => {
  expect(getTotal([1, 2])).toBe(3)
})`,
        flags: ArrangeActAssertLint
      })
    ]
  }),
  fileKinds: [TestFileKind],
  appliesTo: [TestFileKind],
  linting: [ArrangeActAssertLint]
})
