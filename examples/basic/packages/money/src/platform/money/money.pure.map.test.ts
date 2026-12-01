import { expect, it } from "vitest"
import { mapCentsToDollars } from "./money.pure.map.ts"

it("converts cents", () => {
  // Arrange
  const cents = 250
  // Act
  const dollars = mapCentsToDollars(cents)
  // Assert
  expect(dollars).toBe(2.5)
})
