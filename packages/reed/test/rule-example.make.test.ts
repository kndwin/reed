import { describe, expect, it } from "@effect/vitest"
import * as RuleExample from "../src/platform/rule/rule-example.make.ts"

describe("RuleExample.make", () => {
  it("removes the common indent from code that starts on its own line", () => {
    // Arrange
    const code = `
      if (done) {
        return 1
      }
    `
    // Act
    const example = RuleExample.make({ code })
    // Assert
    expect(example.code).toBe("if (done) {\n  return 1\n}")
  })

  it("keeps code that starts on the opening line as written", () => {
    // Arrange
    const code = "const a = 1\n  const b = 2"
    // Act
    const example = RuleExample.make({ code })
    // Assert
    expect(example.code).toBe(code)
  })
})
