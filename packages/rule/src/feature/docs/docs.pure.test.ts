import { describe, expect, it } from "vitest"
import * as Rule from "../../platform/rule/rule.make.ts"
import * as RuleDescription from "../../platform/rule/rule-description.make.ts"
import * as RuleExample from "../../platform/rule/rule-example.make.ts"
import * as RuleLint from "../../platform/rule/rule-lint.make.ts"
import { getRuleMarkdown } from "./docs.pure.ts"

describe("getRuleMarkdown", () => {
  it("renders the description, lints and examples with the flagged lint's id", () => {
    // Arrange
    const lint = RuleLint.make({ id: "curly", message: "Use braces.", builtin: "curly" })
    const rule = Rule.make({
      id: "block-statements",
      description: RuleDescription.make({
        title: "Block statements",
        summary: "Always braces.",
        points: ["One point."],
        examples: [RuleExample.make({ title: "bare", code: "if (a) b()", flags: lint })]
      }),
      linting: [lint]
    })
    // Act
    const markdown = getRuleMarkdown({ rule, file: "+rule/block-statements/block-statements.rule.ts" })
    // Assert
    expect(markdown).toContain("# Block statements")
    expect(markdown).toContain("- One point.")
    expect(markdown).toContain("| `block-statements/curly` | oxlint `curly` | Use braces. |")
    expect(markdown).toContain("## ❌ bare → block-statements/curly")
  })
})
