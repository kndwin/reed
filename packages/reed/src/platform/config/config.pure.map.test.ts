import { describe, expect, it } from "@effect/vitest"
import { mapPathToPosix } from "./config.pure.map.ts"

describe("mapPathToPosix", () => {
  it("turns Windows separators into forward slashes", () => {
    // Arrange
    const path = "packages\\x\\src\\feature\\a.ts"

    // Act
    const posix = mapPathToPosix({ path })

    // Assert
    expect(posix).toBe("packages/x/src/feature/a.ts")
  })
})
