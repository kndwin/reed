import { describe, expect, it } from "@effect/vitest"
import { getTrimmedTitle } from "./todo.pure.ts"

describe("getTrimmedTitle", () => {
  it("trims and collapses spaces", () => {
    // Arrange
    const title = "  Write   a rule "
    // Act
    const trimmed = getTrimmedTitle({ title })
    // Assert
    expect(trimmed).toBe("Write a rule")
  })
})
