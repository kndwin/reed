import { describe, expect, it } from "@effect/vitest"
import { getPlaceable } from "./order.pure.ts"

describe("getPlaceable", () => {
  it("places a draft with a total", () => {
    // Arrange
    const orders = [
      { status: "draft", cents: 100 },
      { status: "placed", cents: 100 }
    ] as const
    // Act
    const placeable = orders.map(getPlaceable)
    // Assert
    expect(placeable).toEqual([true, false])
  })
})
