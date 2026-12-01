import { expect, it } from "vitest"
import { getOpenCount } from "./issue.pure.ts"

it("counts open issues", () => {
  // Arrange
  const issues = [{ done: false }, { done: true }]
  // Act
  const count = getOpenCount(issues)
  // Assert
  expect(count).toBe(1)
})
