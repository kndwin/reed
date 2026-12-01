import { describe, expect, it } from "@effect/vitest"
import { getPatchedTodos, getRemovedTodos, getTrimmedTitle } from "./todo.pure.ts"

const todos = [
  { id: "1", title: "Write rules", done: false },
  { id: "2", title: "Lint them", done: false }
]

describe("getTrimmedTitle", () => {
  it("trims and collapses whitespace", () => {
    // Arrange
    const title = "  Write   the   docs "
    // Act
    const trimmed = getTrimmedTitle({ title })
    // Assert
    expect(trimmed).toBe("Write the docs")
  })
})

describe("getPatchedTodos", () => {
  it("patches only the todo with the id", () => {
    // Arrange
    const patch = { done: true }
    // Act
    const patched = getPatchedTodos({ todos, id: "2", patch })
    // Assert
    expect(patched.map((todo) => todo.done)).toEqual([false, true])
  })
})

describe("getRemovedTodos", () => {
  it("drops the todo with the id", () => {
    // Arrange
    const id = "1"
    // Act
    const removed = getRemovedTodos({ todos, id })
    // Assert
    expect(removed.map((todo) => todo.id)).toEqual(["2"])
  })
})
